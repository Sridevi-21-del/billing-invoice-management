
import React, { useState, useEffect } from 'react';
import { Card, Col, Row, Table, Spinner } from 'react-bootstrap';

interface RecentInvoice {
    id: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    status: string;
    clientName: string;
}

interface DashboardData {
    totalInvoices: number;
    pendingInvoices: number;
    paidInvoices: number;
    totalRevenue: number;
    recentInvoices: RecentInvoice[];
}

const Dashboard: React.FC = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const response = await fetch('http://localhost:5071/api/dashboard/summary');
                if (!response.ok) {
                    throw new Error('Failed to fetch dashboard data');
                }
                const summaryData = await response.json();
                setData(summaryData);
            } catch (err) {
                setError((err as Error).message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return <div className="d-flex justify-content-center mt-5"><Spinner animation="border" /></div>;
    }

    if (error) {
        return <div className="alert alert-danger">Error: {error}</div>;
    }

    return (
        <div>
            <h2>Dashboard</h2>
            <Row className="mb-4">
                <Col md={3}>
                    <Card>
                        <Card.Body>
                            <Card.Title>TOTAL INVOICES</Card.Title>
                            <Card.Text className="fs-2 fw-bold">{data?.totalInvoices}</Card.Text>
                            <Card.Subtitle className="text-muted">All time</Card.Subtitle>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card>
                        <Card.Body>
                            <Card.Title>PENDING</Card.Title>
                            <Card.Text className="fs-2 fw-bold">{data?.pendingInvoices}</Card.Text>
                            <Card.Subtitle className="text-muted">Awaiting payment</Card.Subtitle>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card>
                        <Card.Body>
                            <Card.Title>PAID</Card.Title>
                            <Card.Text className="fs-2 fw-bold">{data?.paidInvoices}</Card.Text>
                            <Card.Subtitle className="text-muted">Successfully paid</Card.Subtitle>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card>
                        <Card.Body>
                            <Card.Title>TOTAL REVENUE</Card.Title>
                            <Card.Text className="fs-2 fw-bold">${data?.totalRevenue.toFixed(2)}</Card.Text>
                            <Card.Subtitle className="text-muted">All time</Card.Subtitle>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <h4>Recent Invoices</h4>
            <Table striped bordered hover responsive>
                <thead>
                    <tr>
                        <th>Invoice Number</th>
                        <th>Client</th>
                        <th>Amount</th>
                        <th>Due Date</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {data?.recentInvoices.map(invoice => (
                        <tr key={invoice.id}>
                            <td>{invoice.invoiceNumber}</td>
                            <td>{invoice.clientName}</td>
                            <td>${invoice.amount.toFixed(2)}</td>
                            <td>{new Date(invoice.dueDate).toLocaleDateString()}</td>
                            <td>{invoice.status}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    );
};

export default Dashboard;
