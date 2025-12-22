import React from "react";
import { HashRouter as Router, Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Button, Typography, Box } from "@mui/material";

// Pages
import StockPage from "./pages/StockPage";
import SalesPage from "./pages/SalesPage";
import SalesHistoryPage from "./pages/SalesHistoryPage";

export default function App() {
  return (
    <Router>
      {/* Navbar */}
      <AppBar position="sticky" color="primary" elevation={3}>
        <Toolbar className="flex justify-between">
          {/* Titre cliquable */}
          <Typography
            variant="h6"
            className="font-bold text-white cursor-pointer no-underline"
            style={{ textDecoration: "none" }}
          >
            ShopFlow
          </Typography>

          <Box className="flex gap-2">
            <Button
              color="inherit"
              component={Link}
              to="/"
              className="hover:bg-blue-700 transition-colors rounded"
            >
              ventes
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="/stock"
              className="hover:bg-blue-700 transition-colors rounded"
            >
              Stock
            </Button>

            <Button
              color="inherit"
              component={Link}
              to="/history"
              className="hover:bg-blue-700 transition-colors rounded"
            >
              Historique
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Contenu des pages */}
      <Box className="p-6 bg-gray-50 min-h-screen">
        <Routes>
          <Route path="/" element={<SalesPage />} />
          <Route path="/stock" element={<StockPage />} />
          <Route path="/history" element={<SalesHistoryPage />} />
        </Routes>
      </Box>
    </Router>
  );
}
