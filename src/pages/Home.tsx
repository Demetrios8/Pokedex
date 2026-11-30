import { useEffect, useState, type ChangeEvent } from "react";
import { Box, Grid, Pagination, Typography } from "@mui/material";
import SearchBar from "../components/SearchBar";
import PokemonCard from "../components/PokemonCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { getErrorMessage, getPokemon, getPokemonList } from "../services/pokemonService";
import type { Pokemon } from "../types/pokemon";

const PAGE_SIZE = 20;
// Limite das 3 primeiras gerações: Kanto (#1-#151), Johto (#152-#251) e Hoenn (#252-#386)
const MAX_POKEMON = 386;

interface SearchResult {
  query: string;
  pokemon: Pokemon | null;
  error: string | null;
}

interface ListResult {
  page: number;
  retryCount: number;
  pokemons: Pokemon[];
  totalCount: number;
  error: string | null;
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  const [page, setPage] = useState<number>(1);
  const [listResult, setListResult] = useState<ListResult | null>(null);
  const [listRetryCount, setListRetryCount] = useState<number>(0);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  useEffect(() => {
    if (!normalizedQuery) return;

    // evita que uma resposta antiga sobrescreva uma busca mais nova
    let cancelled = false;

    getPokemon(normalizedQuery)
      .then((pokemon) => {
        if (!cancelled) setResult({ query: normalizedQuery, pokemon, error: null });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({ query: normalizedQuery, pokemon: null, error: getErrorMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [normalizedQuery, retryCount]);

  useEffect(() => {
    let cancelled = false;
    const offset = (page - 1) * PAGE_SIZE;
    const limit = Math.min(PAGE_SIZE, Math.max(0, MAX_POKEMON - offset));

    if (limit === 0) {
      return;
    }

    getPokemonList(limit, offset)
      .then(async (listData) => {
        const detailedPokemons = await Promise.all(
          listData.results.map((item) => getPokemon(item.name))
        );
        if (!cancelled) {
          setListResult({
            page,
            retryCount: listRetryCount,
            pokemons: detailedPokemons,
            totalCount: Math.min(listData.count, MAX_POKEMON),
            error: null,
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setListResult({
            page,
            retryCount: listRetryCount,
            pokemons: [],
            totalCount: 0,
            error: getErrorMessage(error),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, listRetryCount]);

  // O resultado só vale se for da busca atual; senão, ainda está carregando
  const current = result?.query === normalizedQuery ? result : null;
  const loadingSearch = normalizedQuery !== "" && current === null;
  const searchError = current?.error ?? null;
  const searchedPokemon = current?.pokemon ?? null;

  const currentList =
    listResult?.page === page && listResult?.retryCount === listRetryCount ? listResult : null;
  const loadingList = currentList === null;
  const listError = currentList?.error ?? null;
  const pokemons = currentList?.pokemons ?? [];
  const totalPages = currentList ? Math.ceil(currentList.totalCount / PAGE_SIZE) : 0;

  const handleRetry = () => {
    setResult(null);
    setRetryCount((count) => count + 1);
  };

  const handleListRetry = () => {
    setListResult(null);
    setListRetryCount((count) => count + 1);
  };

  const handlePageChange = (_event: ChangeEvent<unknown>, newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Typography variant="h4" component="h1">
        Pokédex
      </Typography>

      <SearchBar value={searchQuery} onSearch={setSearchQuery} />

      {normalizedQuery ? (
        <>
          {loadingSearch && <Loading />}

          {!loadingSearch && searchError && (
            <ErrorMessage message={searchError} onRetry={handleRetry} />
          )}

          {!loadingSearch && !searchError && searchedPokemon && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <PokemonCard pokemon={searchedPokemon} />
              </Grid>
            </Grid>
          )}

          {!loadingSearch && !searchError && !searchedPokemon && (
            <EmptyState
              title="Nenhum Pokémon encontrado"
              description="Tente buscar por outro nome ou número."
            />
          )}
        </>
      ) : (
        <>
          {loadingList && <Loading />}

          {!loadingList && listError && (
            <ErrorMessage message={listError} onRetry={handleListRetry} />
          )}

          {!loadingList && !listError && pokemons.length === 0 && (
            <EmptyState
              title="Nenhum Pokémon encontrado"
              description="Não foi possível carregar a lista de Pokémon."
            />
          )}

          {!loadingList && !listError && pokemons.length > 0 && (
            <>
              <Grid container spacing={2}>
                {pokemons.map((pokemon) => (
                  <Grid key={pokemon.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    <PokemonCard pokemon={pokemon} />
                  </Grid>
                ))}
              </Grid>

              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={handlePageChange}
                    color="primary"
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