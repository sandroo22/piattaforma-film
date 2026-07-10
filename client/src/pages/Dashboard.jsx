import { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaCheck, FaTimes, FaPlus } from "react-icons/fa";
import { Navbar } from "@/components/Navbar"; 

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";

export default function Dashboard({ token, onLogout }) {
  const [film, setFilm] = useState([]);
  const [nuovoTesto, setNuovoTesto] = useState("");
  const [idInModifica, setIdInModifica] = useState(null);
  const [testoModificato, setTestoModificato] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [idDaEliminare, setIdDaEliminare] = useState(null);

  useEffect(() => {
    if (token) {
      fetch("http://localhost:5000/api/film", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(dati => setFilm(dati))
      .catch(console.error);
    }
  }, [token]);

  const gestisciInvio = (e) => {
    e.preventDefault();
    if (!nuovoTesto.trim()) return;
    fetch("http://localhost:5000/api/film", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ testo: nuovoTesto }),
    })
      .then(res => res.json())
      .then(lista => { setFilm(lista); setNuovoTesto(""); });
  };

  const salvaModifica = (id) => {
    fetch(`http://localhost:5000/api/film/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ testo: testoModificato }),
    })
      .then(res => res.json())
      .then(lista => { setFilm(lista); setIdInModifica(null); });
  };

  const handleConfermaElimina = () => {
    fetch(`http://localhost:5000/api/film/${idDaEliminare}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(lista => { setFilm(lista); setIsModalOpen(false); });
  };

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col">
      <Navbar onLogout={onLogout} />

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">I tuoi Film</h1>
            <p className="text-muted-foreground mt-1">Gestisci e organizza la tua lista in modo semplice.</p>
          </div>

          <Card className="border-border shadow-sm">
            <CardContent className="p-4">
              <form onSubmit={gestisciInvio} className="flex gap-4 items-center">
                <div className="flex-1">
                  <Input 
                    value={nuovoTesto} 
                    onChange={(e) => setNuovoTesto(e.target.value)} 
                    placeholder="Aggiungi un nuovo film o serie..." 
                    className="bg-background"
                  />
                </div>
                <Button type="submit" className="shrink-0">
                  <FaPlus className="mr-2 h-4 w-4" /> Aggiungi
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="rounded-md border bg-background shadow-sm">
            <div className="divide-y divide-border">
              {film.length === 0 && (
                <div className="p-8 text-center text-muted-foreground">
                  Nessun elemento presente. Inizia ad aggiungere qualcosa!
                </div>
              )}
              {film.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                  {idInModifica === item.id ? (
                    <div className="flex w-full items-center gap-3">
                      <Input value={testoModificato} onChange={(e) => setTestoModificato(e.target.value)} className="flex-1 bg-background" autoFocus />
                      <Button variant="default" size="sm" onClick={() => salvaModifica(item.id)}><FaCheck className="mr-2 h-4 w-4" /> Salva</Button>
                      <Button variant="ghost" size="sm" onClick={() => setIdInModifica(null)}><FaTimes className="h-4 w-4" /></Button>
                    </div>
                  ) : (
                    <>
                      <div className="font-medium text-foreground">{item.testo}</div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => { setIdInModifica(item.id); setTestoModificato(item.testo); }}>
                          <FaEdit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" className="h-8 w-8 border-destructive/30 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { setIdDaEliminare(item.id); setIsModalOpen(true); }}>
                          <FaTrash className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-4">
          <Card className="w-full max-w-sm">
            <CardHeader><CardTitle>Conferma Eliminazione</CardTitle></CardHeader>
            <CardContent><p className="text-sm text-muted-foreground">Sei sicuro di voler eliminare questo film?</p></CardContent>
            <CardFooter className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>Annulla</Button>
              <Button variant="destructive" onClick={handleConfermaElimina}>Elimina</Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}