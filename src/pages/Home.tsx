import { useCallback, useState } from "react";
import {
  Box,
  Chip,
  Pagination,
  Typography,
} from "@mui/material";
import SearchBar from "../components/SearchBar";
import PokemonCard from "../components/PokemonCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import { getPokemon, getErrorMessage } from "../services/pokemonService";
import { usePokemonList, GENERATIONS, MAX_POKEMON } from "../hooks/usePokemonList";
import type { Pokemon } from "../types/pokemon";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResult, setSearchResult] = useState<Pokemon | null>(null);
  const [loadingSearch, setLoadingSearch] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const {
    pokemons,
    page,
    totalPages,
    generation,
    loading,
    error,
    goToPage,
    goToGeneration,
    retry,
  } = usePokemonList();

  const isSearching = searchQuery.trim().length > 0;
  const genCfg = GENERATIONS[generation];

  // ─── Busca via API (qualquer Pokémon das 3 gens) ───────────────────────────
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

      if (data.id > MAX_POKEMON) {
        const name = data.name.charAt(0).toUpperCase() + data.name.slice(1);
        setSearchError(
          `${name} é da geração 4 ou superior. Esta Pokédex cobre apenas as 3 primeiras gerações (#1 – #386).`
        );
        return;
      }

      setSearchResult(data);
    } catch (err: unknown) {
      setSearchError(getErrorMessage(err));
    } finally {
      setLoadingSearch(false);
    }
  }, []);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>

      {/* ── Título ── */}
      <Typography variant="h4" component="h1" fontWeight={800} letterSpacing={-0.5}>
        Pokédex
      </Typography>

      {/* ── Barra de busca ── */}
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
            <Box
              sx={{
                "@keyframes fadeInUp": {
                  from: { opacity: 0, transform: "translateY(16px)" },
                  to: { opacity: 1, transform: "translateY(0)" },
                },
                animation: "fadeInUp 0.35s ease-out",
              }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Resultado para <strong>"{searchQuery.trim()}"</strong>
              </Typography>
              <Box sx={{ maxWidth: 220 }}>
                <PokemonCard pokemon={searchResult} />
              </Box>
            </Box>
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
          {/* ── Abas de geração ── */}
          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              flexWrap: "wrap",
            }}
          >
            {Object.entries(GENERATIONS).map(([key, cfg]) => {
              const gen = Number(key);
              const active = generation === gen;
              return (
                <Box
                  key={gen}
                  onClick={() => goToGeneration(gen)}
                  sx={{
                    cursor: "pointer",
                    flex: "1 1 140px",
                    px: 2,
                    py: 1.5,
                    borderRadius: 2,
                    border: `2px solid ${active ? cfg.color : "divider"}`,
                    bgcolor: active ? cfg.bgColor : "background.paper",
                    transition: "all 0.2s ease",
                    userSelect: "none",
                    "&:hover": {
                      borderColor: cfg.color,
                      bgcolor: cfg.bgColor,
                      transform: "translateY(-2px)",
                      boxShadow: `0 4px 12px ${cfg.color}30`,
                    },
                  }}
                >
                  {/* Número romano grande */}
                  <Typography
                    variant="h5"
                    fontWeight={800}
                    sx={{ color: active ? cfg.color : "text.disabled", lineHeight: 1 }}
                  >
                    {cfg.numeral}
                  </Typography>
                  <Typography
                    variant="caption"
                    display="block"
                    color="text.secondary"
                    sx={{ mt: 0.3, mb: 0.8, fontSize: "0.68rem" }}
                  >
                    {cfg.games}
                  </Typography>
                  <Chip
                    label={`${cfg.count} Pokémon`}
                    size="small"
                    sx={{
                      bgcolor: active ? cfg.color : "action.selected",
                      color: active ? "#fff" : "text.secondary",
                      fontWeight: 600,
                      fontSize: "0.65rem",
                      height: 20,
                      transition: "all 0.2s",
                    }}
                  />
                </Box>
              );
            })}
          </Box>

          {/* ── Banner da geração ativa ── */}
          <Box
            sx={{
              borderLeft: `4px solid ${genCfg.color}`,
              pl: 2,
              py: 0.5,
              bgcolor: genCfg.bgColor,
              borderRadius: "0 8px 8px 0",
              transition: "all 0.3s ease",
            }}
          >
            <Typography variant="h6" fontWeight={700} color={genCfg.color}>
              {genCfg.label}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {genCfg.games} &nbsp;·&nbsp; {genCfg.range} &nbsp;·&nbsp;{" "}
              <strong>{genCfg.count} Pokémon</strong>
            </Typography>
          </Box>

          {/* ── Grid de cards ── */}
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
              {/* key muda ao trocar página/geração → React remonta → animação dispara */}
              <Box
                key={`gen${generation}-page${page}`}
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
                }}
              >
                {pokemons.map((pokemon, index) => (
                  <Box
                    key={pokemon.id}
                    sx={{
                      "@keyframes fadeInUp": {
                        from: { opacity: 0, transform: "translateY(20px)" },
                        to: { opacity: 1, transform: "translateY(0)" },
                      },
                      animation: `fadeInUp 0.3s ease-out ${index * 0.03}s both`,
                    }}
                  >
                    <PokemonCard pokemon={pokemon} />
                  </Box>
                ))}
              </Box>

              {/* ── Paginação ── */}
              {totalPages > 1 && (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 0.5,
                    mt: 1,
                  }}
                >
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_e, value) => goToPage(value)}
                    size="large"
                    showFirstButton
                    showLastButton
                    sx={{
                      "& .MuiPaginationItem-root.Mui-selected": {
                        bgcolor: genCfg.color,
                        color: "#fff",
                        "&:hover": { bgcolor: genCfg.color, opacity: 0.9 },
                      },
                      "& .MuiPaginationItem-root": {
                        "&:hover": { bgcolor: genCfg.bgColor },
                      },
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Página {page} de {totalPages} &nbsp;·&nbsp;{" "}
                    {genCfg.count} Pokémon na {genCfg.label}
                  </Typography>
                </Box>
              )}
            </>
          )}
        </>
      )}
    </Box>
  );
}
