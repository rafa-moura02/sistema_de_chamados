using Microsoft.EntityFrameworkCore;

namespace ChamadosApi
{
    public class ChamadoDbContext : DbContext
    {
        public ChamadoDbContext(DbContextOptions<ChamadoDbContext> options)
            : base(options)
        {
        }
        public DbSet<Chamado> Chamados { get; set; } = null!;
    }
}