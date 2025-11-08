
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BillingInvoiceManagement.Infrastructure.Data;
using BillingInvoiceManagement.Domain.Models;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations;
using System;

namespace BillingInvoiceManagement.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PaymentsController : ControllerBase
    {
        // Define a DTO for incoming payment data
        public class PaymentDto
        {
            public Guid? Id { get; set; }
            
            [Required]
            public Guid InvoiceId { get; set; }

            [Required]
            public string CardHolderName { get; set; } = string.Empty;

            [Required]
            public string CardType { get; set; } = string.Empty;

            [Required]
            [StringLength(16, MinimumLength = 16)]
            public string CardNumber { get; set; } = string.Empty;

            [Required]
            public string ExpiryDate { get; set; } = string.Empty;
            // CVV is intentionally omitted for security
        }

        private readonly ApplicationDbContext _context;

        public PaymentsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/Payments
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Payment>>> GetPayments()
        {
            // It's better to project to an anonymous type or a DTO to control the output
            // and ensure casing is correct for the frontend.
            var payments = await _context.Payments
                .Include(p => p.Invoice)
                .Select(p => new 
                {
                    p.Id,
                    p.Amount,
                    p.CardHolderName,
                    p.CardType,
                    p.CardNumberLast4,
                    p.ExpiryDate,
                    p.PaymentDate,
                    p.InvoiceId,
                    Invoice = new { InvoiceNumber = p.Invoice != null ? p.Invoice.InvoiceNumber : null }
                })
                .ToListAsync();
            return Ok(payments);
        }

        // GET: api/Payments/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Payment>> GetPayment(Guid id)
        {
            var payment = await _context.Payments.Include(p => p.Invoice).FirstOrDefaultAsync(p => p.Id == id);
        
            if (payment == null)
            {
                return NotFound();
            }
        
            // Project to an anonymous type to control the casing for consistency.
            return Ok(new {
                payment.Id,
                payment.Amount,
                payment.CardHolderName,
                payment.CardType,
                payment.CardNumberLast4,
                payment.ExpiryDate,
                payment.PaymentDate,
                payment.InvoiceId,
                Invoice = new { InvoiceNumber = payment.Invoice != null ? payment.Invoice.InvoiceNumber : null }
            });
        }

        // POST: api/Payments
        [HttpPost]
        public async Task<ActionResult<Payment>> PostPayment(PaymentDto paymentDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var invoice = await _context.Invoices.FindAsync(paymentDto.InvoiceId);
            if (invoice == null)
            {
                return BadRequest("Invalid Invoice ID.");
            }
        
            var newPayment = new Payment
            {
                // The payment amount is the total amount of the invoice being paid
                Amount = invoice.Amount, 
                PaymentDate = DateTime.UtcNow,
                InvoiceId = paymentDto.InvoiceId,
                CardHolderName = paymentDto.CardHolderName,
                CardType = paymentDto.CardType,
                // IMPORTANT: Only store the last 4 digits
                CardNumberLast4 = paymentDto.CardNumber.Substring(paymentDto.CardNumber.Length - 4),
                ExpiryDate = paymentDto.ExpiryDate
            };

            _context.Payments.Add(newPayment);
            await _context.SaveChangesAsync();
            
            return CreatedAtAction(nameof(GetPayment), new { id = newPayment.Id }, newPayment);
        }

        // PUT: api/Payments/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutPayment(Guid id, PaymentDto paymentDto) // Note: Editing payments is complex and often disallowed. This is a simplified example.
        {
            if (id != paymentDto.Id)
            {
                return BadRequest();
            }
            // For simplicity, we'll prevent editing of payment methods. 
            // In a real app, you'd likely delete and create a new one.
            return BadRequest("Editing existing payment methods is not supported.");
        }

        // DELETE: api/Payments/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePayment(Guid id)
        {
            var payment = await _context.Payments.FindAsync(id);
            if (payment == null)
            {
                return NotFound();
            }

            _context.Payments.Remove(payment);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool PaymentExists(Guid id)
        {
            return _context.Payments.Any(e => e.Id == id);
        }
    }
}
