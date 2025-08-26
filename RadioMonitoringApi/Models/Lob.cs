using System.Text.Json.Serialization;

namespace RadioMonitoringApi.Models
{
    public class Lob
    {
        public int Id { get; set; }
        public int Receiver_id { get; set; }
        public decimal Frequency { get; set; }
        public decimal Doa { get; set; }
        public DateTime Timestamp { get; set; }

        [JsonIgnore]
        public Receiver? Receiver { get; set; }
    }
}
