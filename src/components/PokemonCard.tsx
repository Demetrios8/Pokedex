import {
  Box,
  Card,
  CardActionArea,
  CardContent,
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

  const primaryType = pokemon.types[0]?.type.name ?? "normal";
  const typeColor = TYPE_COLORS[primaryType] ?? "#777";

  return (
    <Card
      sx={{
        height: "100%",
        transition: "transform 0.18s, box-shadow 0.18s",
        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: `0 8px 24px ${typeColor}50`,
        },
      }}
    >
      <CardActionArea component={Link} to={`/pokemon/${pokemon.id}`} sx={{ height: "100%" }}>
        {/* Faixa colorida do tipo no topo */}
        <Box
          sx={{
            height: 6,
            bgcolor: typeColor,
            transition: "height 0.18s",
            ".MuiCard-root:hover &": { height: 8 },
          }}
        />

        {/* Imagem com fundo suave do tipo */}
        <Box
          sx={{
            bgcolor: `${typeColor}18`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: 150,
            transition: "background-color 0.3s",
          }}
        >
          <Box
            component="img"
            src={image}
            alt={pokemon.name}
            sx={{
              height: 130,
              width: 130,
              objectFit: "contain",
              transition: "transform 0.3s ease",
              ".MuiCard-root:hover &": { transform: "scale(1.08)" },
            }}
          />
        </Box>

        <CardContent sx={{ pt: 1.5 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            #{String(pokemon.id).padStart(3, "0")}
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{ textTransform: "capitalize", fontWeight: 700, lineHeight: 1.2, mb: 1 }}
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
                  fontSize: "0.65rem",
                  height: 20,
                }}
              />
            ))}
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}