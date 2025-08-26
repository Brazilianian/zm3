using Microsoft.EntityFrameworkCore;
using RadioMonitoringApi.Models;

namespace RadioMonitoringApi.Data
{
    public class RadioMonitoringContext : DbContext
    {
        public RadioMonitoringContext(DbContextOptions<RadioMonitoringContext> options) : base(options)
        {
        }

        public DbSet<Receiver> Receivers { get; set; }
        public DbSet<Lob> Lobs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Receiver>(entity =>
            {
                entity.ToTable("receivers");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(255);
                entity.Property(e => e.Latitude).HasColumnType("decimal(10, 8)");
                entity.Property(e => e.Longitude).HasColumnType("decimal(11, 8)");
                entity.HasMany(e => e.Lobs)
                      .WithOne(l => l.Receiver)
                      .HasForeignKey(l => l.Receiver_id);
            });

            modelBuilder.Entity<Lob>(entity =>
            {
                entity.ToTable("lobs");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Frequency).HasColumnType("decimal(10, 4)");
                entity.Property(e => e.Doa).HasColumnType("decimal(5, 2)");
                entity.Property(e => e.Timestamp).HasDefaultValueSql("CURRENT_TIMESTAMP");
            });
        }
    }
}
