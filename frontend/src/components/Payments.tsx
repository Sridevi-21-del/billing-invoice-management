import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form } from 'react-bootstrap';

interface Payment {
    id: string;
    amount: number;
    cardHolderName: string;
    cardType: string;
    cardNumberLast4: string;
    expiryDate: string;
    paymentDate: string;
    invoiceId: string;
    invoice: { invoiceNumber: string; };
}

interface Invoice {
    id: string;
    invoiceNumber: string;
}

const Payments: React.FC = () => {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
    const [formData, setFormData] = useState({ 
        invoiceId: '', 
        cardType: 'Visa', 
        cardNumber: '', 
        cardHolderName: '', 
        expiryDate: '', 
        cvv: '' 
    });

    useEffect(() => {
        fetchPayments();
        fetchInvoices();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:5071/api/payments');
            if (!response.ok) {
                throw new Error('Failed to fetch payments');
            }
            const data = await response.json();
            setPayments(data);
        } catch (error) {
            setError((error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const fetchInvoices = async () => {
        try {
            const response = await fetch('http://localhost:5071/api/invoices');
            if (!response.ok) {
                throw new Error('Failed to fetch invoices');
            }
            const data = await response.json();
            setInvoices(data);
        } catch (error) {
            setError((error as Error).message);
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedPayment(null);
        setFormData({ 
            invoiceId: '', 
            cardType: 'Visa', 
            cardNumber: '', 
            cardHolderName: '', 
            expiryDate: '', 
            cvv: '' 
        });
    };

    const handleShowModal = (payment: Payment | null) => {
        // Editing is disabled on the backend, so this only handles adding new payments.
        setSelectedPayment(payment);
        // Reset form for adding a new payment
        handleCloseModal();
        setShowModal(true);
    };

    const handleSave = async () => {
        // Frontend validation to ensure an invoice is selected
        if (!formData.invoiceId) {
            setError("Please select an invoice.");
            return;
        }

        const method = selectedPayment ? 'PUT' : 'POST';
        const url = 'http://localhost:5071/api/payments'; // Always POST for new payments

        const bodyData: any = {
            invoiceId: formData.invoiceId,
            cardHolderName: formData.cardHolderName,
            cardType: formData.cardType,
            cardNumber: formData.cardNumber,
            expiryDate: formData.expiryDate,
        };
        const body = JSON.stringify(bodyData);

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: body,
            });

            if (!response.ok) {
                let errorMessage = `Failed to save payment (Status: ${response.status})`;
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

            fetchPayments();
            handleCloseModal();
        } catch (error) {
            setError((error as Error).message);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this payment?')) {
            try {
                const response = await fetch(`http://localhost:5071/api/payments/${id}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to delete payment');
                }

                fetchPayments();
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
            <h2>Payments</h2>
            <Button variant="primary" className="mb-3" onClick={() => handleShowModal(null)}>Add Payment</Button> 
            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Payment Method</th>
                        <th>Amount</th>
                        <th>Payment Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {payments.map(p => (
                        <tr key={p.id}>
                            <td>
                                <div><strong>{p.cardHolderName}</strong></div>
                                <div>{p.cardType} •••• {p.cardNumberLast4}</div>
                                <div>Expires: {p.expiryDate}</div>
                            </td>
                            <td>${p.amount.toFixed(2)}</td>
                            <td>{new Date(p.paymentDate).toLocaleDateString()}</td>
                            <td>
                                {/* Editing is disabled for simplicity */}
                                <Button variant="warning" size="sm" className="me-2" disabled>Edit</Button>
                                <Button variant="danger" size="sm" onClick={() => handleDelete(p.id)}>Delete</Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal show={showModal} onHide={handleCloseModal}>
                <Modal.Header closeButton>
                    <Modal.Title>Add Payment</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Invoice</Form.Label>
                            <Form.Control as="select" value={formData.invoiceId} onChange={(e) => setFormData({ ...formData, invoiceId: e.target.value })} required>
                                <option value="">Select an invoice</option>
                                {invoices.map(invoice => (
                                    <option key={invoice.id} value={invoice.id}>{invoice.invoiceNumber}</option>
                                ))}
                            </Form.Control>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Card Type</Form.Label>
                            <Form.Control as="select" value={formData.cardType} onChange={(e) => setFormData({ ...formData, cardType: e.target.value })} required>
                                <option>Visa</option>
                                <option>Mastercard</option>
                                <option>JCB</option>
                                <option>UnionPay</option>
                                <option>American Express</option>
                            </Form.Control>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Card Holder Name</Form.Label>
                            <Form.Control type="text" placeholder="e.g. Sridevi" value={formData.cardHolderName} onChange={(e) => setFormData({ ...formData, cardHolderName: e.target.value })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Card Number</Form.Label>
                            <Form.Control type="text" placeholder="16-digit card number" maxLength={16} value={formData.cardNumber} onChange={(e) => setFormData({ ...formData, cardNumber: e.target.value })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Expiry Date</Form.Label>
                            <Form.Control type="text" placeholder="MM/YY" value={formData.expiryDate} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} required />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>CVV</Form.Label>
                            <Form.Control type="text" placeholder="3 or 4-digit CVV" maxLength={4} value={formData.cvv} onChange={(e) => setFormData({ ...formData, cvv: e.target.value })} required />
                            <Form.Text className="text-muted">Your CVV is not stored and is used for verification only.</Form.Text>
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

export default Payments;