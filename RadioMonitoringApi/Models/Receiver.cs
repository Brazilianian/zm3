namespace RadioMonitoringApi.Models
{
    public class Receiver
    {
        public int Id { get; set; }
        public required string Name { get; set; }
        public decimal Latitude { get; set; }
        public decimal Longitude { get; set; }
        public List<Lob> Lobs { get; set; } = new List<Lob>();
    }
}
