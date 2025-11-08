
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace BillingInvoiceManagement.Domain.Models
{
    public class Client
    {
        public Guid Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PhoneNumber { get; set; } = string.Empty;

        public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
    }
}
