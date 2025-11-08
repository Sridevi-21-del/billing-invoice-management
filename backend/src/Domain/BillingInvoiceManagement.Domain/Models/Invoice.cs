
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace BillingInvoiceManagement.Domain.Models
{
    public class Invoice
    {
        public Guid Id { get; set; }

        [Required]
        [StringLength(50)]
        public string InvoiceNumber { get; set; } = string.Empty;

        [Required]
        [Range(0.01, 1000000.00)]
        public decimal Amount { get; set; }

        [Required]
        [Range(0, 100)]
        public decimal TaxRate { get; set; }

        [Required]
        public DateTime DueDate { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = string.Empty;

        [Required]
        public Guid ClientId { get; set; }
        public Client Client { get; set; } = null!;

        public ICollection<Payment> Payments { get; set; } = new List<Payment>();
    }
}
