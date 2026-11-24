import { useCallback, useEffect, useState } from "react";
import { getPokemon, getPokemonList, getErrorMessage } from "../services/pokemonService";
import type { Pokemon } from "../types/pokemon";

export const PAGE_SIZE = 20;

interface UsePokemonListResult {
  pokemons: Pokemon[];
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  goToPage: (newPage: number) => void;
  retry: () => void;
}

export function usePokemonList(): UsePokemonListResult {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Busca os dados completos (imagem + tipos) da página solicitada
  const fetchPage = useCallback(async (pageNum: number) => {
    setLoading(true);
    setError(null);

    const offset = (pageNum - 1) * PAGE_SIZE;

    try {
      // 1) Busca a lista paginada (nome + url)
      const listData = await getPokemonList(PAGE_SIZE, offset);
      setTotalPages(Math.ceil(listData.count / PAGE_SIZE));

      // 2) Para cada item, busca os dados completos em paralelo
      const detailedPokemons = await Promise.all(
        listData.results.map((item) => getPokemon(item.name))
      );

      // 3) Substitui os cards (cada página é independente)
      setPokemons(detailedPokemons);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Recarrega sempre que a página muda
  useEffect(() => {
    void fetchPage(page);
  }, [page, fetchPage]);

  // Troca de página e rola para o topo
  const goToPage = useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Tenta novamente a página atual após erro
  const retry = useCallback(() => {
    void fetchPage(page);
  }, [page, fetchPage]);

  return { pokemons, page, totalPages, loading, error, goToPage, retry };
}
