import { useCallback, useEffect, useState } from "react";
import { getPokemon, getPokemonList, getErrorMessage } from "../services/pokemonService";
import type { Pokemon } from "../types/pokemon";

export const PAGE_SIZE = 20;

/** Configuração de cada geração */
export interface GenerationConfig {
  label: string;
  numeral: string;      // I, II, III
  games: string;
  startOffset: number;  // offset na PokeAPI (índice base-0)
  count: number;        // total de Pokémon nessa geração
  color: string;        // cor primária
  bgColor: string;      // fundo suave (tint)
  range: string;        // "#1 – #151"
}

export const GENERATIONS: Record<number, GenerationConfig> = {
  1: {
    label: "Geração I",
    numeral: "I",
    games: "Red · Blue · Yellow",
    startOffset: 0,
    count: 151,
    color: "#C62828",
    bgColor: "rgba(198,40,40,0.08)",
    range: "#1 – #151",
  },
  2: {
    label: "Geração II",
    numeral: "II",
    games: "Gold · Silver · Crystal",
    startOffset: 151,
    count: 100,
    color: "#E65100",
    bgColor: "rgba(230,81,0,0.08)",
    range: "#152 – #251",
  },
  3: {
    label: "Geração III",
    numeral: "III",
    games: "Ruby · Sapphire · Emerald",
    startOffset: 251,
    count: 135,
    color: "#2E7D32",
    bgColor: "rgba(46,125,50,0.08)",
    range: "#252 – #386",
  },
};

/** Total de Pokémon cobertos (3 primeiras gerações) */
export const MAX_POKEMON = Object.values(GENERATIONS).reduce(
  (sum, g) => sum + g.count,
  0
);

interface UsePokemonListResult {
  pokemons: Pokemon[];
  page: number;
  totalPages: number;
  generation: number;
  loading: boolean;
  error: string | null;
  goToPage: (newPage: number) => void;
  goToGeneration: (gen: number) => void;
  retry: () => void;
}

export function usePokemonList(): UsePokemonListResult {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [page, setPage] = useState<number>(1);
  const [generation, setGeneration] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (gen: number, pageNum: number) => {
    setLoading(true);
    setError(null);

    const cfg = GENERATIONS[gen];
    const relativeOffset = (pageNum - 1) * PAGE_SIZE;
    const absoluteOffset = cfg.startOffset + relativeOffset;
    // Garante que a última página não ultrapasse o limite da geração
    const limit = Math.min(PAGE_SIZE, cfg.count - relativeOffset);

    setTotalPages(Math.ceil(cfg.count / PAGE_SIZE));

    try {
      // 1) Lista paginada (nome + url)
      const listData = await getPokemonList(limit, absoluteOffset);

      // 2) Dados completos em paralelo (imagem, tipos, stats…)
      const detailed = await Promise.all(
        listData.results.map((item) => getPokemon(item.name))
      );

      setPokemons(detailed);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Recarrega quando geração ou página muda
  useEffect(() => {
    void fetchPage(generation, page);
  }, [generation, page, fetchPage]);

  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goToGeneration = useCallback((gen: number) => {
    setGeneration(gen);
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const retry = useCallback(() => {
    void fetchPage(generation, page);
  }, [generation, page, fetchPage]);

  return {
    pokemons,
    page,
    totalPages,
    generation,
    loading,
    error,
    goToPage,
    goToGeneration,
    retry,
  };
}
