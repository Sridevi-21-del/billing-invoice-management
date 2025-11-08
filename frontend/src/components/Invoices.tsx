import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form } from 'react-bootstrap';

interface Invoice {
    id: string;
    invoiceNumber: string;
    amount: number;
    taxRate: number;
    dueDate: string;
    status: string;
    clientId: string;
    client: { name: string; };
}

interface Client {
    id: string;
    name: string;
}

const Invoices: React.FC = () => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [formData, setFormData] = useState({ invoiceNumber: '', subtotal: 0, taxRate: 0, dueDate: '', status: '', clientId: '' });

    useEffect(() => {
        fetchInvoices();
        fetchClients();
    }, []);

    const fetchInvoices = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5071/api/invoices');
            if (!response.ok) {
                throw new Error('Failed to fetch invoices');
            }
            const data = await response.json();
            setInvoices(data);
        } catch (error) {
            setError((error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const fetchClients = async () => {
        try {
            const response = await fetch('http://localhost:5071/api/clients');
            if (!response.ok) {
                throw new Error('Failed to fetch clients');
            }
            const data = await response.json();
            setClients(data);
        } catch (error) {
            setError((error as Error).message);
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedInvoice(null);
        setFormData({ invoiceNumber: '', subtotal: 0, taxRate: 0, dueDate: '', status: '', clientId: '' });
    };

    const handleShowModal = (invoice: Invoice | null) => {
        setSelectedInvoice(invoice);
        if (invoice) {
            // When editing, we need to calculate the subtotal from the total amount and tax rate
            const subtotal = invoice.amount / (1 + invoice.taxRate / 100);
            setFormData({ 
                invoiceNumber: invoice.invoiceNumber, 
                subtotal: subtotal, 
                taxRate: invoice.taxRate, 
                dueDate: new Date(invoice.dueDate).toISOString().split('T')[0], 
                status: invoice.status, 
                clientId: invoice.clientId 
            });
        } else {
            // For a new invoice, start with default values
            setFormData({ invoiceNumber: '', subtotal: 0, taxRate: 0, dueDate: new Date().toISOString().split('T')[0], status: '', clientId: '' });
        }
        setShowModal(true);
    };

    const handleSave = async () => {
        // Frontend validation to ensure a client is selected
        if (!formData.clientId) {
            setError("Please select a client.");
            return;
        }

        const method = selectedInvoice ? 'PUT' : 'POST';
        const url = selectedInvoice ? `http://localhost:5071/api/invoices/${selectedInvoice.id}` : 'http://localhost:5071/api/invoices';

        // Find the full client object from state to send to the backend
        const totalAmount = formData.subtotal * (1 + formData.taxRate / 100);

        const bodyData: any = {
            invoiceNumber: formData.invoiceNumber,
            // The 'amount' sent to the backend is the final calculated total
            amount: totalAmount,
            taxRate: formData.taxRate,
            dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
            status: formData.status,
            clientId: formData.clientId,
        };
        const body = selectedInvoice ? JSON.stringify({ ...bodyData, id: selectedInvoice.id }) : JSON.stringify(bodyData);

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: body,
            });

            if (!response.ok) {
                let errorMessage = `Failed to save invoice (Status: ${response.status})`;
                try {
                    const errorData = await response.json();
                    // Attempt to extract a more specific error message from the JSON response
                    if (errorData.message) {
                        errorMessage = errorData.message;
                    } else if (errorData.errors) {
                        // Common format for ASP.NET Core validation errors
                        const validationErrors = Object.values(errorData.errors).flat().join('; ');
                        errorMessage = `Validation failed: ${validationErrors}`;
                    } else {
                        errorMessage = JSON.stringify(errorData); // Fallback to raw JSON
                    }
                } catch (jsonError) {
                    // If response is not JSON, try to read as plain text
                    try {
                        const textError = await response.text();
                        if (textError) errorMessage = textError;
                    } catch (textReadError) { /* ignore */ }
                }
                throw new Error(errorMessage);
            }

            fetchInvoices();
            handleCloseModal();
        } catch (error) {
            setError((error as Error).message);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            try {
                const response = await fetch(`http://localhost:5071/api/invoices/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete invoice');
                }

                fetchInvoices();
            } catch (error) {
                setError((error as Error).message);
            }
        }
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error) {
        return <div>Error: {error}</div>;
    }

    return (
        <div>
            <h2>Invoices</h2>
            <Button variant="primary" className="mb-3" onClick={() => handleShowModal(null)}>Add Invoice</Button> 
            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Invoice Number</th>
                        <th>Client</th>
                        <th>Amount</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map(invoice => (
                        <tr key={invoice.id}>
                            <td>{invoice.invoiceNumber}</td>
                            <td>{clients.find(c => c.id === invoice.clientId)?.name}</td>
                            <td>${invoice.amount.toFixed(2)}</td>
                            <td>{new Date(invoice.dueDate).toLocaleDateString()}</td>
                            <td>{invoice.status}</td>
                            <td>
                                <Button variant="warning" size="sm" className="me-2" onClick={() => handleShowModal(invoice)}>Edit</Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(invoice.id)}>Delete</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={handleCloseModal}>
                <Modal.Header closeButton>
                    <Modal.Title>{selectedInvoice ? 'Edit Invoice' : 'Add Invoice'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Invoice Number</Form.Label>
                            <Form.Control type="text" placeholder="Enter invoice number" value={formData.invoiceNumber} onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Client</Form.Label>
                            <Form.Control as="select" value={formData.clientId} onChange={(e) => setFormData({ ...formData, clientId: e.target.value })} required>
                                <option value="">Select a client</option>
                                {clients.map(client => (
                                    <option key={client.id} value={client.id}>{client.name}</option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Amount</Form.Label>
                            <Form.Control type="number" placeholder="Enter subtotal amount" value={formData.subtotal} onChange={(e) => setFormData({ ...formData, subtotal: parseFloat(e.target.value) || 0 })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Tax Rate (%)</Form.Label>
                            <Form.Control type="number" placeholder="Enter tax rate" value={formData.taxRate} onChange={(e) => setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Total Amount</Form.Label>
                            <Form.Control 
                                type="text" 
                                readOnly 
                                disabled 
                                value={`$${(formData.subtotal * (1 + formData.taxRate / 100)).toFixed(2)}`} 
                                style={{ backgroundColor: '#e9ecef', cursor: 'not-allowed' }}
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Due Date</Form.Label>
                            <Form.Control type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Status</Form.Label>
                            <Form.Control type="text" placeholder="Enter status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} required />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>Close</Button>
                    <Button variant="primary" onClick={handleSave}>Save Changes</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
};

export default Invoices;