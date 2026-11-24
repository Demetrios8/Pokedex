import { useCallback, useState } from "react";
import {
  Box,
  Pagination,
  Typography,
} from "@mui/material";
import SearchBar from "../components/SearchBar";
import PokemonCard from "../components/PokemonCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { getPokemon, getErrorMessage } from "../services/pokemonService";
import { usePokemonList } from "../hooks/usePokemonList";
import type { Pokemon } from "../types/pokemon";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState<string>("");

  // ─── Estado da busca via API ───────────────────────────────────────────────
  const [searchResult, setSearchResult] = useState<Pokemon | null>(null);
  const [loadingSearch, setLoadingSearch] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // ─── Hook de listagem com paginação (Integrante 2) ─────────────────────────
  const { pokemons, page, totalPages, loading, error, goToPage, retry } =
    usePokemonList();

  const isSearching = searchQuery.trim().length > 0;

  // Chamado pelo SearchBar após o debounce
  const handleSearch = useCallback(async (value: string) => {
    setSearchQuery(value);

    const query = value.trim().toLowerCase();

    if (!query) {
      setSearchResult(null);
      setSearchError(null);
      return;
    }

    setLoadingSearch(true);
    setSearchError(null);
    setSearchResult(null);

    try {
      const data = await getPokemon(query);
      setSearchResult(data);
    } catch (err: unknown) {
      setSearchError(getErrorMessage(err));
    } finally {
      setLoadingSearch(false);
    }
  }, []);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Typography variant="h4" component="h1" fontWeight={700}>
        Pokédex
      </Typography>

      <SearchBar value={searchQuery} onSearch={handleSearch} />

      {/* ══════════════ MODO BUSCA ══════════════ */}
      {isSearching && (
        <>
          {loadingSearch && <Loading />}

          {!loadingSearch && searchError && (
            <ErrorMessage
              message={searchError}
              onRetry={() => void handleSearch(searchQuery)}
            />
          )}

          {!loadingSearch && !searchError && searchResult && (
            <>
              <Typography variant="body2" color="text.secondary">
                Resultado para <strong>"{searchQuery.trim()}"</strong>
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                }}
              >
                <PokemonCard pokemon={searchResult} />
              </Box>
            </>
          )}

          {!loadingSearch && !searchError && !searchResult && (
            <EmptyState
              title="Nenhum Pokémon encontrado"
              description="Tente buscar por outro nome ou número."
            />
          )}
        </>
      )}

      {/* ══════════════ MODO LISTAGEM ══════════════ */}
      {!isSearching && (
        <>
          {loading && <Loading />}

          {!loading && error && (
            <ErrorMessage message={error} onRetry={retry} />
          )}

          {!loading && !error && pokemons.length === 0 && (
            <EmptyState
              title="Nenhum Pokémon encontrado"
              description="Não foi possível carregar a lista."
            />
          )}

          {!loading && !error && pokemons.length > 0 && (
            <>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                }}
              >
                {pokemons.map((pokemon) => (
                  <PokemonCard key={pokemon.id} pokemon={pokemon} />
                ))}
              </Box>

              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_e, value) => goToPage(value)}
                    color="primary"
                    size="large"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </>
          )}
        </>
      )}
    </Box>
  );
}
