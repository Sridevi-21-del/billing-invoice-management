using BillingInvoiceManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using System.Threading.Tasks;

namespace BillingInvoiceManagement.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetDashboardSummary()
        {
            var totalInvoices = await _context.Invoices.CountAsync();
            var pendingInvoices = await _context.Invoices.CountAsync(i => i.Status.ToLower() == "pending");
            var paidInvoices = await _context.Invoices.CountAsync(i => i.Status.ToLower() == "paid");
            var totalRevenue = await _context.Invoices
                                        .Where(i => i.Status.ToLower() == "paid")
                                        .SumAsync(i => i.Amount);

            var recentInvoices = await _context.Invoices
                .Include(i => i.Client)
                .OrderByDescending(i => i.DueDate)
                .Take(5)
                .Select(i => new
                {
                    i.Id,
                    i.InvoiceNumber,
                    i.Amount,
                    i.DueDate,
                    i.Status,
                    ClientName = i.Client.Name
                })
                .ToListAsync();

            var summary = new
            {
                TotalInvoices = totalInvoices,
                PendingInvoices = pendingInvoices,
                PaidInvoices = paidInvoices,
                TotalRevenue = totalRevenue,
                RecentInvoices = recentInvoices
            };

            return Ok(summary);
        }
    }
}