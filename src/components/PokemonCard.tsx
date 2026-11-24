import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import type { Pokemon } from "../types/pokemon";

interface Props {
  pokemon: Pokemon;
}

/** Mapeamento de tipo → cor de fundo (inspirado nas cores oficiais dos jogos) */
const TYPE_COLORS: Record<string, string> = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

export default function PokemonCard({ pokemon }: Props) {
  const image =
    pokemon.sprites.other["official-artwork"].front_default ??
    pokemon.sprites.front_default ??
    "";

  return (
    <Card
      sx={{
        transition: "transform 0.18s, box-shadow 0.18s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 6,
        },
      }}
    >
      <CardActionArea component={Link} to={`/pokemon/${pokemon.id}`}>
        <CardMedia
          component="img"
          height="160"
          image={image}
          alt={pokemon.name}
          sx={{ objectFit: "contain", p: 1, bgcolor: "action.hover" }}
        />
        <CardContent>
          <Typography variant="caption" color="text.secondary">
            #{String(pokemon.id).padStart(3, "0")}
          </Typography>
          <Typography
            variant="h6"
            sx={{ textTransform: "capitalize", fontWeight: 600, mb: 1 }}
          >
            {pokemon.name}
          </Typography>

          {/* Badges de tipo */}
          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
            {pokemon.types.map(({ type }) => (
              <Chip
                key={type.name}
                label={type.name}
                size="small"
                sx={{
                  textTransform: "capitalize",
                  bgcolor: TYPE_COLORS[type.name] ?? "#777",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                }}
              />
            ))}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}