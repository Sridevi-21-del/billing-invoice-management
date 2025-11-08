
using System;
using System.ComponentModel.DataAnnotations;

namespace BillingInvoiceManagement.Domain.Models
{
    public class Payment
    {
        public Guid Id { get; set; }

        [Required]
        [Range(0.01, 1000000.00)]
        public decimal Amount { get; set; }

        [Required]
        public DateTime PaymentDate { get; set; }

        // New Properties for Payment Method
        // These are nullable to support older payment records
        public string? CardHolderName { get; set; }

        public string? CardType { get; set; }

        [StringLength(4)]
        public string? CardNumberLast4 { get; set; }

        public string? ExpiryDate { get; set; }
        // End of New Properties

        [Required]
        public Guid InvoiceId { get; set; }
        public Invoice Invoice { get; set; } = null!;
    }
}
