using BillingInvoiceManagement.Domain.Models;
using BillingInvoiceManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace BillingInvoiceManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InvoicesController : ControllerBase
    {
        // Define a DTO for incoming invoice data
        public class InvoiceDto
        {
            public Guid? Id { get; set; }
            [Required]
            public string InvoiceNumber { get; set; } = string.Empty;
            [Required]
            public decimal Amount { get; set; }
            [Required]
            public decimal TaxRate { get; set; }
            [Required]
            public DateTime DueDate { get; set; }
            [Required]
            public string Status { get; set; } = string.Empty;
            [Required]
            public Guid ClientId { get; set; }
        }

        private readonly ApplicationDbContext _context;

        public InvoicesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/invoices
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Invoice>>> GetInvoices()
        {
            var invoices = await _context.Invoices
                .Include(i => i.Client) // Eagerly load the related Client data
                .Select(i => new
                {
                    i.Id,
                    i.InvoiceNumber,
                    i.Amount,
                    i.TaxRate,
                    i.DueDate,
                    i.Status,
                    i.ClientId,
                    Client = new { i.Client.Name }
                })
                .ToListAsync();
            return Ok(invoices);
        }

        // GET: api/invoices/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Invoice>> GetInvoice(Guid id)
        {
            var invoice = await _context.Invoices.Include(i => i.Client).FirstOrDefaultAsync(i => i.Id == id);

            if (invoice == null)
            {
                return NotFound();
            }

            return Ok(new
            {
                invoice.Id,
                invoice.InvoiceNumber,
                invoice.Amount,
                invoice.TaxRate,
                invoice.DueDate,
                invoice.Status,
                invoice.ClientId,
                Client = new { invoice.Client.Name }
            });
        }

        // POST: api/invoices
        [HttpPost]
        public async Task<ActionResult<Invoice>> PostInvoice(InvoiceDto invoiceDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var newInvoice = new Invoice
            {
                InvoiceNumber = invoiceDto.InvoiceNumber,
                Amount = invoiceDto.Amount,
                TaxRate = invoiceDto.TaxRate,
                DueDate = invoiceDto.DueDate,
                Status = invoiceDto.Status,
                ClientId = invoiceDto.ClientId
            };

            _context.Invoices.Add(newInvoice);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetInvoice), new { id = newInvoice.Id }, newInvoice);
        }

        // PUT: api/invoices/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutInvoice(Guid id, InvoiceDto invoiceDto)
        {
            if (id != invoiceDto.Id)
            {
                return BadRequest();
            }

            var existingInvoice = await _context.Invoices.FindAsync(id);
            if (existingInvoice == null)
            {
                return NotFound();
            }

            // Update properties of the existing invoice from the incoming data
            existingInvoice.InvoiceNumber = invoiceDto.InvoiceNumber;
            existingInvoice.Amount = invoiceDto.Amount;
            existingInvoice.TaxRate = invoiceDto.TaxRate;
            existingInvoice.DueDate = invoiceDto.DueDate;
            existingInvoice.Status = invoiceDto.Status;
            existingInvoice.ClientId = invoiceDto.ClientId;

            try
            {
                // Save the changes made to the existingInvoice
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Invoices.Any(e => e.Id == id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/invoices/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteInvoice(Guid id)
        {
            var invoice = await _context.Invoices.FindAsync(id);
            if (invoice == null)
            {
                return NotFound();
            }

            _context.Invoices.Remove(invoice);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}