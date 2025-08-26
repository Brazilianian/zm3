using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RadioMonitoringApi.Data;
using RadioMonitoringApi.Models;

namespace RadioMonitoringApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LobsController : ControllerBase
    {
        private readonly RadioMonitoringContext _context;

        public LobsController(RadioMonitoringContext context)
        {
            _context = context;
        }

        // GET: api/Lobs/ByReceiver/5
        [HttpGet("ByReceiver/{receiverId}")]
        public async Task<ActionResult<IEnumerable<Lob>>> GetLobsForReceiver(int receiverId)
        {
            return await _context.Lobs.Where(l => l.Receiver_id == receiverId).ToListAsync();
        }
        
        // GET: api/Lobs/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Lob>> GetLob(int id)
        {
            var lob = await _context.Lobs.FindAsync(id);

            if (lob == null)
            {
                return NotFound();
            }

            return lob;
        }

        // POST: api/Lobs
        [HttpPost]
        public async Task<ActionResult<Lob>> PostLob(Lob lob)
        {
            _context.Lobs.Add(lob);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetLob), new { id = lob.Id }, lob);
        }

        // PUT: api/Lobs/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutLob(int id, Lob lob)
        {
            if (id != lob.Id)
            {
                return BadRequest();
            }

            _context.Entry(lob).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!LobExists(id))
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

        // DELETE: api/Lobs/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLob(int id)
        {
            var lob = await _context.Lobs.FindAsync(id);
            if (lob == null)
            {
                return NotFound();
            }

            _context.Lobs.Remove(lob);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool LobExists(int id)
        {
            return _context.Lobs.Any(e => e.Id == id);
        }
    }
}
