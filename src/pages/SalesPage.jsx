import React, { useState, useEffect } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Card,
  CardContent,
  Grid,
  Divider,
  Autocomplete,
} from "@mui/material";
import {
  Add,
  Remove,
  ShoppingCart,
  CheckCircle,
  QrCodeScanner,
  Delete,
} from "@mui/icons-material";
import { listenBarcode } from "./../utils/helper";

export default function SalesPage() {
  const [products, setProducts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [saleForm, setSaleForm] = useState({
    total: 0,
    totalCost: 0, // Coût total d'achat (caché)
    totalBenefit: 0, // Bénéfice total (caché)
    products: [],
    buyerName: "",
    payed: 0,
    statu: "non-payer",
    date: "",
  });
  const [rendu, setRendu] = useState(0);
  const [searchValue, setSearchValue] = useState(null);
  const [buyerName, setBuyerName] = useState("");
  const [payedAmount, setPayedAmount] = useState(0);

  useEffect(() => {
    const storedProducts = localStorage.getItem("products");
    if (storedProducts) setProducts(JSON.parse(storedProducts));
  }, []);

  const getStatus = (payed, total) => {
    if (payed === 0) return "non-payer";
    if (payed >= total) return "completement payer";
    return "partiellement payer";
  };

  useEffect(() => {
    const stopScanner = listenBarcode((code) => {
      const product = products.find((p) => p.barcodes?.includes(code));
      addProductToSale(product);
    });
    return () => stopScanner && stopScanner();
  }, [products]);
  

  // Fonction pour recalculer le total, le coût et le bénéfice
  const recalcTotals = (productList) => {
    const totals = productList.reduce(
      (acc, p) => {
        const sellingPrice = parseFloat(p.sellingPrice) || 0;
        const purchasePrice = parseFloat(p.purchasePrice) || 0;
        const quantity = p.quantity || 0;

        return {
          total: acc.total + sellingPrice * quantity,
          totalCost: acc.totalCost + purchasePrice * quantity,
          totalBenefit:
            acc.totalBenefit + (sellingPrice - purchasePrice) * quantity,
        };
      },
      { total: 0, totalCost: 0, totalBenefit: 0 }
    );

    return totals;
  };

  const addProductToSale = (product) => {
    if (!product) return;

    setSaleForm((prev) => {
      const existing = prev.products.find((p) => p.id === product.id);

      let updated;

      if (existing) {
        const stockProduct = products.find((p) => p.id === product.id);
        const currentStock = parseInt(stockProduct?.currentQuantity || 0);

        if (existing.quantity >= currentStock) {
          alert(`Quantité maximale en stock atteinte pour ${product.name}`);
          return prev;
        }

        updated = prev.products.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      } else {
        updated = [
          ...prev.products,
          {
            ...product,
            quantity: 1,
            purchasePrice: product.purchasePrice || 0,
            sellingPrice: product.sellingPrice || 0,
          },
        ];
      }

      const totals = recalcTotals(updated);
      return {
        ...prev,
        products: updated,
        total: totals.total,
        totalCost: totals.totalCost,
        totalBenefit: totals.totalBenefit,
      };
    });
  };

  const increaseQty = (id) => {
    setSaleForm((prev) => {
      const updated = prev.products.map((p) => {
        if (p.id !== id) return p;

        const stockProduct = products.find((prod) => prod.id === id);
        if (!stockProduct) return p;

        const currentStock = parseInt(stockProduct.currentQuantity) || 0;

        if (p.quantity >= currentStock) {
          alert(`Quantité maximale en stock atteinte pour ${p.name}`);
          return p;
        }

        return { ...p, quantity: p.quantity + 1 };
      });

      const totals = recalcTotals(updated);
      return {
        ...prev,
        products: updated,
        total: totals.total,
        totalCost: totals.totalCost,
        totalBenefit: totals.totalBenefit,
      };
    });
  };

  const decreaseQty = (id) => {
    setSaleForm((prev) => {
      const updated = prev.products
        .map((p) =>
          p.id === id ? { ...p, quantity: Math.max(1, p.quantity - 1) } : p
        )
        .filter((p) => p.quantity > 0);

      const totals = recalcTotals(updated);
      return {
        ...prev,
        products: updated,
        total: totals.total,
        totalCost: totals.totalCost,
        totalBenefit: totals.totalBenefit,
      };
    });
  };

  const removeProductFromSale = (id) => {
    setSaleForm((prev) => {
      const updated = prev.products.filter((p) => p.id !== id);
      const totals = recalcTotals(updated);
      return {
        ...prev,
        products: updated,
        total: totals.total,
        totalCost: totals.totalCost,
        totalBenefit: totals.totalBenefit,
      };
    });
  };

  const handleOpenDialog = () => setOpenDialog(true);
  const handleCloseDialog = () => setOpenDialog(false);

  const handleValidate = () => {
    const saleDate = new Date().toISOString();
    const finalSale = {
      ...saleForm,
      date: saleDate,
      buyerName,
      payed: payedAmount > saleForm.total ? saleForm.total : payedAmount,
      // Bénéfice est déjà calculé dans saleForm.totalBenefit
    };

    // Mettre à jour le stock
    const updatedProducts = products.map((p) => {
      const soldProduct = saleForm.products.find((sp) => sp.id === p.id);

      if (soldProduct) {
        const currentQty = parseInt(p.currentQuantity) || 0;
        const soldQty = soldProduct.quantity || 0;
        return {
          ...p,
          currentQuantity: Math.max(0, currentQty - soldQty).toString(),
        };
      }
      return p;
    });

    setProducts(updatedProducts);
    localStorage.setItem("products", JSON.stringify(updatedProducts));

    // Enregistrer la vente avec bénéfice (sans afficher)
    const storedSales = localStorage.getItem("sales");
    const sales = storedSales ? JSON.parse(storedSales) : [];
    sales.push(finalSale);
    localStorage.setItem("sales", JSON.stringify(sales));

    // Réinitialiser le formulaire
    setSaleForm({
      total: 0,
      totalCost: 0,
      totalBenefit: 0,
      products: [],
      buyerName: "",
      payed: 0,
      statu: "non-payer",
      date: "",
    });
    setBuyerName("");
    setPayedAmount(0);
    setRendu(0);
    setOpenDialog(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completement payer":
        return "success";
      case "partiellement payer":
        return "warning";
      case "non-payer":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: "0 auto" }}>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <ShoppingCart sx={{ mr: 2, fontSize: 32, color: "primary.main" }} />
        <Typography variant="h4" component="h1" fontWeight="bold">
          Point de Vente
        </Typography>
        <Chip
          icon={<QrCodeScanner />}
          label="Scanner activé"
          color="info"
          variant="outlined"
          sx={{ ml: 3 }}
        />
      </Box>

      <Autocomplete
        options={products}
        getOptionLabel={(option) => option.name}
        value={searchValue}
        onChange={(event, newValue) => {
          setSearchValue(null);
          addProductToSale(newValue);
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Ajouter un produit par nom"
            variant="outlined"
          />
        )}
        sx={{ mb: 3 }}
      />

      {saleForm.products.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            textAlign: "center",
            border: "2px dashed #e0e0e0",
            borderRadius: 3,
            backgroundColor: "#fafafa",
          }}
        >
          <QrCodeScanner
            sx={{ fontSize: 60, color: "text.secondary", mb: 2 }}
          />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Aucun produit scanné
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Scannez des produits ou utilisez la recherche pour commencer
          </Typography>
        </Paper>
      ) : (
        <>
          <Card elevation={2} sx={{ mb: 3, borderRadius: 2 }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "primary.light" }}>
                    <TableCell sx={{ fontWeight: "bold", color: "white" }}>
                      Produit
                    </TableCell>
                    <TableCell
                      sx={{ fontWeight: "bold", color: "white" }}
                      align="right"
                    >
                      Prix unitaire
                    </TableCell>
                    <TableCell
                      sx={{ fontWeight: "bold", color: "white" }}
                      align="center"
                    >
                      Quantité
                    </TableCell>
                    <TableCell
                      sx={{ fontWeight: "bold", color: "white" }}
                      align="right"
                    >
                      Sous-total
                    </TableCell>
                    <TableCell
                      sx={{ fontWeight: "bold", color: "white" }}
                      align="center"
                    >
                      Action
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {saleForm.products.map((p) => {
                    const sellingPrice = parseFloat(p.sellingPrice) || 0;
                    const quantity = p.quantity || 0;
                    const subTotal = sellingPrice * quantity;

                    return (
                      <TableRow
                        key={p.id}
                        hover
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell>
                          <Typography fontWeight="medium">{p.name}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold">
                            {sellingPrice.toFixed(2)} DA
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() => decreaseQty(p.id)}
                              color="error"
                              sx={{
                                border: "1px solid",
                                borderColor: "error.main",
                              }}
                            >
                              <Remove fontSize="small" />
                            </IconButton>
                            <Typography
                              sx={{ mx: 2, minWidth: 40, fontWeight: "bold" }}
                            >
                              {p.quantity}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={() => increaseQty(p.id)}
                              color="primary"
                              sx={{
                                border: "1px solid",
                                borderColor: "primary.main",
                              }}
                            >
                              <Add fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold" color="success.main">
                            {subTotal.toFixed(2)} DA
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            color="error"
                            onClick={() => removeProductFromSale(p.id)}
                          >
                            <Delete />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>

          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card elevation={2} sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Résumé de la vente
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography color="text.secondary">
                      Nombre d'articles :
                    </Typography>
                    <Typography fontWeight="medium">
                      {saleForm.products.length}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography color="text.secondary">
                      Total articles :
                    </Typography>
                    <Typography fontWeight="medium">
                      {saleForm.products.reduce(
                        (sum, p) => sum + p.quantity,
                        0
                      )}
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Typography variant="h5" fontWeight="bold">
                      Total à payer :
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="primary">
                      {saleForm.total.toFixed(2)} DA
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<CheckCircle />}
                onClick={handleOpenDialog}
                sx={{
                  py: 2,
                  borderRadius: 2,
                  fontSize: "1.1rem",
                  boxShadow: 3,
                  "&:hover": { boxShadow: 6 },
                }}
              >
                Valider la vente
              </Button>
            </Grid>
          </Grid>
        </>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ bgcolor: "primary.main", color: "white" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <CheckCircle sx={{ mr: 1 }} />
            Validation de la vente
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <TextField
            fullWidth
            label="Nom de l'acheteur (optionnel)"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            margin="normal"
            variant="outlined"
            sx={{ mb: 2 }}
          />

          <TextField
            fullWidth
            label="Montant payé (DA)"
            type="number"
            value={payedAmount}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              setPayedAmount(value);

              const status = getStatus(value, saleForm.total);
              setRendu(value > saleForm.total ? value - saleForm.total : 0);
              setSaleForm((prev) => ({
                ...prev,
                payed: value > prev.total ? prev.total : value,
                statu: status,
              }));
            }}
            margin="normal"
            variant="outlined"
            InputProps={{
              startAdornment: (
                <Typography sx={{ mr: 1 }} color="text.secondary">
                  DA
                </Typography>
              ),
            }}
            sx={{ mb: 3 }}
          />

          <Card variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Total à payer :
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {saleForm.total.toFixed(2)} DA
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" color="text.secondary">
                  Montant à rendre :
                </Typography>
                <Typography
                  variant="h6"
                  fontWeight="bold"
                  color={rendu > 0 ? "success.main" : "text.primary"}
                >
                  {rendu.toFixed(2)} DA
                </Typography>
              </Grid>
            </Grid>
          </Card>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 2,
            }}
          >
            <Typography variant="body1">Statut du paiement :</Typography>
            <Chip
              label={saleForm.statu}
              color={getStatusColor(saleForm.statu)}
              variant="filled"
              size="medium"
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={handleCloseDialog}
            variant="outlined"
            sx={{ borderRadius: 2, px: 3 }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleValidate}
            variant="contained"
            startIcon={<CheckCircle />}
            sx={{ borderRadius: 2, px: 4 }}
            disabled={saleForm.products.length === 0}
          >
            Confirmer la vente
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
