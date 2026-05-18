import { useEffect, useMemo, useState } from "react";
import "./App.css";

function App() {
  
  const [cards, setCards] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedRarity, setSelectedRarity] = useState("all");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("default");
  const [loading, setLoading] = useState(true);

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("pokemon-favorites");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("pokemon-favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    setLoading(true);

    fetch(`https://api.pokemontcg.io/v2/cards?page=${page}&pageSize=48`)
      .then((response) => response.json())
      .then((data) => {
        setCards(data.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error al cargar las cartas:", error);
        setLoading(false);
      });
  }, [page]);

  const isFavorite = (cardId) => favorites.includes(cardId);

  const toggleFavorite = (cardId) => {
    if (isFavorite(cardId)) {
      setFavorites(favorites.filter((id) => id !== cardId));
    } else {
      setFavorites([...favorites, cardId]);
    }
  };

  // Obtener tipos únicos de las cartas cargadas
  const availableTypes = useMemo(() => {
    const typesSet = new Set();

    cards.forEach((card) => {
      card.types?.forEach((type) => {
        typesSet.add(type);
      });
    });

    return Array.from(typesSet).sort();
  }, [cards]);
  const availableRarities = useMemo(() => {
    const raritySet = new Set();
  
    cards.forEach((card) => {
      if (card.rarity) {
        raritySet.add(card.rarity);
      }
    });
  
    return Array.from(raritySet).sort();
  }, [cards]);

  const filteredCards = cards
    .filter((card) => {
      const matchesSearch = card.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFavoriteFilter = showFavoritesOnly
        ? isFavorite(card.id)
        : true;

        const matchesType =
        selectedType === "all"
          ? true
          : card.types?.includes(selectedType);
      
      const matchesRarity =
        selectedRarity === "all"
          ? true
          : card.rarity === selectedRarity;
      
      return (
        matchesSearch &&
        matchesFavoriteFilter &&
        matchesType &&
        matchesRarity
      );
    })
    .sort((a, b) => {
      if (sortOrder === "az") {
        return a.name.localeCompare(b.name);
      }

      if (sortOrder === "za") {
        return b.name.localeCompare(a.name);
      }

      return 0;
    });

  return (
    <main className="app">
      <section className="hero">
        <h1>PokéCards</h1>
        <p>Aplicación web para consultar, buscar y guardar cartas Pokémon.</p>

        <section className="stats">
          <div className="stat-card">
            <span>{cards.length}</span>
            <p>Cartas cargadas</p>
          </div>

          <div className="stat-card">
            <span>{filteredCards.length}</span>
            <p>Resultados visibles</p>
          </div>

          <div className="stat-card">
            <span>{favorites.length}</span>
            <p>Favoritos</p>
          </div>

          <div className="stat-card">
            <span>{page}</span>
            <p>Página actual</p>
          </div>
        </section>

        <input
          className="search-input"
          type="text"
          placeholder="Buscar carta por nombre..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="controls">
          <button
            className={`filter-button ${showFavoritesOnly ? "active" : ""}`}
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          >
            {showFavoritesOnly ? "Ver todas las cartas" : "Ver solo favoritos"}
          </button>

          <select
            className="sort-select"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="default">Orden original</option>
            <option value="az">Ordenar A-Z</option>
            <option value="za">Ordenar Z-A</option>
          </select>
          <select
  className="sort-select"
  value={selectedRarity}
  onChange={(event) => setSelectedRarity(event.target.value)}
>
  <option value="all">Todas las rarezas</option>
  {availableRarities.map((rarity) => (
    <option key={rarity} value={rarity}>
      {rarity}
    </option>
  ))}
</select>

          <select
            className="sort-select"
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
          >
            <option value="all">Todos los tipos</option>
            {availableTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading ? (
        <p className="loading">Cargando cartas...</p>
      ) : filteredCards.length === 0 ? (
        <p className="empty-message">No se encontraron cartas.</p>
      ) : (
        <>
          <section className="cards-grid">
            {filteredCards.map((card) => (
              <article
                className="card"
                key={card.id}
                onClick={() => setSelectedCard(card)}
              >
                <button
                  className={`favorite-button ${
                    isFavorite(card.id) ? "active" : ""
                  }`}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleFavorite(card.id);
                  }}
                >
                  ⭐
                </button>

                <img src={card.images.small} alt={card.name} />
                <h2>{card.name}</h2>
                <p>{card.supertype}</p>
              </article>
            ))}
          </section>

          {!showFavoritesOnly && (
            <section className="pagination">
              <button onClick={() => setPage(page - 1)} disabled={page === 1}>
                Anterior
              </button>

              <span>Página {page}</span>

              <button onClick={() => setPage(page + 1)}>Siguiente</button>
            </section>
          )}
        </>
      )}

      {selectedCard && (
        <div className="modal-overlay" onClick={() => setSelectedCard(null)}>
          <section className="modal" onClick={(event) => event.stopPropagation()}>
            <button
              className="close-button"
              onClick={() => setSelectedCard(null)}
            >
              ✕
            </button>

            <img
              className="modal-image"
              src={selectedCard.images.large}
              alt={selectedCard.name}
            />

            <div className="modal-info">
              <h2>{selectedCard.name}</h2>
              <p>
                <strong>HP:</strong> {selectedCard.hp || "No disponible"}
              </p>
              <p>
                <strong>Tipo:</strong>{" "}
                {selectedCard.types?.join(", ") || "No disponible"}
              </p>
              <p>
                <strong>Rareza:</strong>{" "}
                {selectedCard.rarity || "No disponible"}
              </p>
              <p>
                <strong>Colección:</strong>{" "}
                {selectedCard.set?.name || "No disponible"}
              </p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;