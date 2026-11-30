import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Stack,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import type { Pokemon } from "../types/pokemon";
import FavoriteButton from "./FavoriteButton";
import TypeBadge from "./TypeBadge";

interface Props {
  pokemon: Pokemon;
}

export default function PokemonCard({ pokemon }: Props) {
  const image =
    pokemon.sprites.other["official-artwork"].front_default ??
    pokemon.sprites.front_default ??
    "";

  const formattedId = `#${String(pokemon.id).padStart(3, "0")}`;

  return (
    <Card
      sx={{
        height: "100%",
        position: "relative",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 6,
        },
      }}
    >
      <Box sx={{ position: "absolute", top: 6, right: 6, zIndex: 1 }}>
        <FavoriteButton id={pokemon.id} />
      </Box>

      <CardActionArea
        component={Link}
        to={`/pokemon/${pokemon.id}`}
        sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
      >
        <CardMedia
          component="img"
          height="160"
          image={image}
          alt={pokemon.name}
          sx={{ objectFit: "contain", p: 2, pt: 3 }}
        />
        <CardContent sx={{ flexGrow: 1, pt: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            {formattedId}
          </Typography>
          <Typography variant="h6" sx={{ textTransform: "capitalize", mb: 1 }}>
            {pokemon.name}
          </Typography>
          <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
            {pokemon.types.map((item) => (
              <TypeBadge key={item.type.name} type={item.type.name} />
            ))}
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}