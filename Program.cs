using System;
using ChamadosApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.StaticFiles;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<ChamadoDbContext>(options =>
    options.UseSqlite("Data Source=chamados.db"));

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
});

var app = builder.Build();

app.UseCors("AllowAll");

app.UseDefaultFiles();
app.UseStaticFiles(); 

app.MapGet("/chamados", async (ChamadoDbContext db) =>
    await db.Chamados.ToListAsync()
);

app.MapGet("/chamados/{id}", async (int id, ChamadoDbContext db) => {
    var chamado = await db.Chamados.FindAsync(id);
    return chamado is not null ? Results.Ok(chamado) : Results.NotFound("Chamado não existe");
});

app.MapPost("/chamados", async(ChamadoDbContext db, Chamado novoChamado) => {
    
    novoChamado.DataAbertura = DateTime.Now; 
    
    db.Chamados.Add(novoChamado);
    await db.SaveChangesAsync();
    return Results.Created($"/chamados/{novoChamado.Id}", novoChamado);
});

app.MapPut("/chamados/{id}", async(ChamadoDbContext db, int id, Chamado chamadoAtualizado) => {

    var chamado = await db.Chamados.FindAsync(id);
    if (chamado is null) return Results.NotFound("Chamado não encontrado");

    chamado.Titulo = chamadoAtualizado.Titulo;
    chamado.Descricao = chamadoAtualizado.Descricao;
    chamado.Status = chamadoAtualizado.Status;
    
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.MapDelete("/chamados/{id}", async(ChamadoDbContext db, int id) => {
    var chamado = await db.Chamados.FindAsync(id);
    if (chamado is null) return Results.NotFound("Chamado não encontrado");
    
    db.Chamados.Remove(chamado);
    await db.SaveChangesAsync();
    return Results.Ok();
});

app.Run();