namespace ChamadosApi
{
    public class Chamado
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descricao { get; set; } = string.Empty;
        public string Status { get; set; } = "Aberto"; 
        public DateTime DataAbertura { get; set; } = DateTime.Now;
    }
}