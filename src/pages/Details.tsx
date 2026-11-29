import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// ⚠️ CONFIRMAR estes caminhos/exports com o que existe no repositório.
import { getPokemon, getErrorMessage } from '../services/pokemonService';
import type { Pokemon } from '../types/pokemon';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import StatBar from '../components/StatBar';
import TypeBadge from '../components/TypeBadge';
import FavoriteButton from '../components/FavoriteButton';

// ID válido = inteiro positivo (ex.: "25"). "abc", "0", "-1" e "1.5" são inválidos.
const isValidId = (value?: string): value is string =>
  !!value && /^[1-9]\d*$/.test(value);

const formatNumber = (id: number) => `#${String(id).padStart(3, '0')}`;
const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1).replace(/-/g, ' ');

export default function Details() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Mudar esse número dispara uma nova busca (botão "Tentar novamente").
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isValidId(id)) {
      setPokemon(null);
      setError('ID inválido. Use um número inteiro positivo, como 25.');
      setLoading(false);
      return;
    }

    // Evita atualizar o estado se o usuário trocar de página no meio da requisição.
    let ignore = false;
    setLoading(true);
    setError(null);

    getPokemon(id)
      .then((data: Pokemon) => {
        if (!ignore) setPokemon(data);
      })
      .catch((err: unknown) => {
        if (ignore) return;
        setPokemon(null);
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError(`Nenhum Pokémon encontrado com o número ${id}.`);
        } else {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const backButton = (
    <Button
      startIcon={<ArrowBackIcon />}
      onClick={() => navigate('/')}
      sx={{ mb: 2 }}
    >
      Voltar para a lista
    </Button>
  );

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Loading />
      </Container>
    );
  }

  if (error || !pokemon) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        {backButton}
        <ErrorMessage message={error ?? 'Não foi possível carregar o Pokémon.'} />
        {isValidId(id) && (
          <Button variant="outlined" onClick={() => setAttempt((n) => n + 1)} sx={{ mt: 2 }}>
            Tentar novamente
          </Button>
        )}
      </Container>
    );
  }

  const image =
    pokemon.sprites.other?.['official-artwork']?.front_default ??
    pokemon.sprites.front_default ??
    undefined;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {backButton}

      <Card>
        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 3, md: 5 },
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              alignItems: 'start',
            }}
          >
            {/* Coluna da imagem */}
            <Box sx={{ textAlign: 'center' }}>
              {image ? (
                <Box
                  component="img"
                  src={image}
                  alt={`Imagem de ${pokemon.name}`}
                  sx={{ width: '100%', maxWidth: 360, height: 'auto' }}
                />
              ) : (
                <Typography color="text.secondary">Sem imagem disponível</Typography>
              )}
            </Box>

            {/* Coluna das informações */}
            <Box>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    {formatNumber(pokemon.id)}
                  </Typography>
                  <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
                    {capitalize(pokemon.name)}
                  </Typography>
                </Box>
                <FavoriteButton id={pokemon.id} />
              </Stack>

              <Stack direction="row" spacing={1} sx={{ my: 2, flexWrap: 'wrap', rowGap: 1 }}>
                {pokemon.types.map((t) => (
                  <TypeBadge key={t.type.name} type={t.type.name} />
                ))}
              </Stack>

              <Stack direction="row" spacing={4} sx={{ mb: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Altura
                  </Typography>
                  {/* A PokéAPI devolve altura em decímetros e peso em hectogramas. */}
                  <Typography variant="h6">{(pokemon.height / 10).toFixed(1)} m</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Peso
                  </Typography>
                  <Typography variant="h6">{(pokemon.weight / 10).toFixed(1)} kg</Typography>
                </Box>
              </Stack>

              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Habilidades
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                {pokemon.abilities.map((a) => (
                  <Chip
                    key={a.ability.name}
                    label={capitalize(a.ability.name)}
                    variant="outlined"
                  />
                ))}
              </Stack>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" component="h2" gutterBottom>
            Atributos base
          </Typography>
          <Stack spacing={1.5}>
            {pokemon.stats.map((s) => (
              <StatBar key={s.stat.name} name={capitalize(s.stat.name)} value={s.base_stat} />
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
