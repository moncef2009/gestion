import React, { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Box,
  Typography,
  Chip,
  Grid,
  Card,
  CardContent,
  Divider,
  Alert,
  InputAdornment,
  Tooltip,
  alpha,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  OutlinedInput,
} from "@mui/material";
import {
  Delete,
  Edit,
  Add,
  Search,
  Inventory,
  QrCodeScanner,
  LocalOffer,
  Numbers,
  CalendarToday,
  Sort,
  FilterList,
  AttachMoney,
  TrendingUp,
  Warning,
  Close,
} from "@mui/icons-material";
import { listenBarcode } from "./../utils/helper";

export default function StockPage() {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState("");
  const [filterBy, setFilterBy] = useState("name");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState({
    id: "",
    name: "",
    purchasePrice: "",
    sellingPrice: "",
    currentQuantity: "",
    alertQuantity: "",
    expiry: "",
    barcodes: [], // 👈 Maintenant un tableau de codes-barres
  });
  const [newBarcode, setNewBarcode] = useState(""); // Pour l'ajout de nouveau code-barres

  useEffect(() => {
    const storedProducts = localStorage.getItem("products");
    if (storedProducts) setProducts(JSON.parse(storedProducts));
  }, []);

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    if (openDialog || filterBy === "barcode") {
      const stopScanner = listenBarcode((code) => {
        if (openDialog) {
          // Si on est dans le dialog, on l'ajoute au formulaire
          handleAddBarcode(code);
        } else if (filterBy === "barcode") {
          setFilter(code);
        }
      });
      return () => stopScanner();
    }
  }, [openDialog, filterBy]);

  const handleOpenDialog = (index = null) => {
    if (index !== null) {
      setForm(products[index]);
      setEditingIndex(index);
    } else {
      setForm({
        id: uuidv4(),
        name: "",
        purchasePrice: "",
        sellingPrice: "",
        currentQuantity: "",
        alertQuantity: "5",
        expiry: "",
        barcodes: [], // Tableau vide pour nouveau produit
      });
      setEditingIndex(null);
    }
    setNewBarcode(""); // Réinitialiser le champ de saisie
    setOpenDialog(true);
  };

  const handleCloseDialog = () => setOpenDialog(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Fonction pour ajouter un code-barres
  const handleAddBarcode = (barcode) => {
    if (barcode && !form.barcodes.includes(barcode)) {
      setForm({
        ...form,
        barcodes: [...form.barcodes, barcode],
      });
      setNewBarcode(""); // Réinitialiser le champ
    }
  };

  // Fonction pour supprimer un code-barres
  const handleRemoveBarcode = (barcodeToRemove) => {
    setForm({
      ...form,
      barcodes: form.barcodes.filter((barcode) => barcode !== barcodeToRemove),
    });
  };

  const handleSave = () => {
    // Validation: au moins un code-barres requis
    if (form.barcodes.length === 0) {
      alert("Veuillez ajouter au moins un code-barres");
      return;
    }

    if (editingIndex !== null) {
      const updatedProducts = [...products];
      updatedProducts[editingIndex] = form;
      setProducts(updatedProducts);
    } else {
      setProducts([...products, form]);
    }
    setOpenDialog(false);
  };

  const handleDelete = (index) =>
    setProducts(products.filter((_, i) => i !== index));

  const handleFilterByChange = (_, newFilterBy) => {
    if (newFilterBy) setFilterBy(newFilterBy);
    setFilter("");
  };

  // Filtrer les produits en fonction des codes-barres
  const filteredProducts = products.filter((p) => {
    if (filterBy === "name") {
      return p.name.toLowerCase().includes(filter.toLowerCase());
    } else if (filterBy === "barcode") {
      // Vérifier si le filtre correspond à n'importe quel code-barres
      return p.barcodes.some((barcode) =>
        barcode.toLowerCase().includes(filter.toLowerCase())
      );
    }
    return true;
  });

  const getTotalStockValue = () => {
    return products.reduce((total, product) => {
      return (
        total +
        (parseFloat(product.purchasePrice) || 0) *
          (parseInt(product.currentQuantity) || 0)
      );
    }, 0);
  };

  const getTotalProfitValue = () => {
    return products.reduce((total, product) => {
      const purchasePrice = parseFloat(product.purchasePrice) || 0;
      const sellingPrice = parseFloat(product.sellingPrice) || 0;
      const quantity = parseInt(product.currentQuantity) || 0;
      return total + (sellingPrice - purchasePrice) * quantity;
    }, 0);
  };

  const getLowStockProducts = () => {
    return products.filter((p) => {
      const currentQuantity = parseInt(p.currentQuantity) || 0;
      const alertQuantity = parseInt(p.alertQuantity) || 5;
      return currentQuantity <= alertQuantity;
    });
  };

  const getExpiredProducts = () => {
    return products.filter((p) => {
      if (!p.expiry) return false;
      return new Date(p.expiry) < new Date();
    });
  };

  const formatCurrency = (amount) => {
    return parseFloat(amount || 0).toFixed(2);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "grey.50", minHeight: "100vh" }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
          <Inventory sx={{ mr: 2, fontSize: 40, color: "primary.main" }} />
          <Box>
            <Typography
              variant="h4"
              component="h1"
              fontWeight="bold"
              color="grey.800"
            >
              Gestion du Stock
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {products.length} produits en stock • Valeur d'achat:{" "}
              {getTotalStockValue().toFixed(2)} DA • Profit potentiel:{" "}
              {getTotalProfitValue().toFixed(2)} DA
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {getLowStockProducts().length > 0 && (
            <Grid item xs={12} md={6}>
              <Alert
                severity="warning"
                icon={<Warning />}
                sx={{
                  borderRadius: 2,
                  height: "100%",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" fontWeight="medium">
                  ⚠️ {getLowStockProducts().length} produit(s) en stock faible
                </Typography>
              </Alert>
            </Grid>
          )}
          {getExpiredProducts().length > 0 && (
            <Grid item xs={12} md={6}>
              <Alert
                severity="error"
                icon={<Warning />}
                sx={{
                  borderRadius: 2,
                  height: "100%",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" fontWeight="medium">
                  ⚠️ {getExpiredProducts().length} produit(s) expiré(s)
                </Typography>
              </Alert>
            </Grid>
          )}
        </Grid>
      </Box>

      <Card elevation={2} sx={{ mb: 4, borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={5}>
              <TextField
                fullWidth
                placeholder={
                  filterBy === "name"
                    ? "Rechercher un produit par nom..."
                    : "Scanner ou saisir un code-barres..."
                }
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                size="small"
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search color="action" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 2 },
                }}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FilterList color="action" />
                <Typography variant="body2" color="text.secondary">
                  Filtrer par:
                </Typography>
                <ToggleButtonGroup
                  value={filterBy}
                  exclusive
                  onChange={handleFilterByChange}
                  size="small"
                  sx={{
                    ml: 1,
                    "& .MuiToggleButton-root": {
                      px: 2,
                      py: 0.5,
                      borderRadius: 1,
                      borderColor: "grey.300",
                      "&.Mui-selected": {
                        bgcolor: "primary.main",
                        color: "white",
                        "&:hover": {
                          bgcolor: "primary.dark",
                        },
                      },
                    },
                  }}
                >
                  <ToggleButton value="name">
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <Sort fontSize="small" />
                      Nom
                    </Box>
                  </ToggleButton>
                  <ToggleButton value="barcode">
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <QrCodeScanner fontSize="small" />
                      Code-barres
                    </Box>
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Grid>

            <Grid item xs={12} md={3}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
                sx={{
                  py: 1,
                  borderRadius: 2,
                  boxShadow: 2,
                  "&:hover": {
                    boxShadow: 4,
                    transform: "translateY(-1px)",
                  },
                  transition: "all 0.2s",
                }}
              >
                Nouveau Produit
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <TableContainer
        component={Paper}
        elevation={2}
        sx={{
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          overflow: "auto",
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: alpha("#1976d2", 0.08) }}>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Inventory fontSize="small" />
                  Produit
                </Box>
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold", py: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <AttachMoney fontSize="small" />
                  Prix d'achat
                </Box>
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold", py: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <TrendingUp fontSize="small" />
                  Prix de vente
                </Box>
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold", py: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <Numbers fontSize="small" />
                  Stock actuel
                </Box>
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold", py: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    gap: 1,
                  }}
                >
                  <Warning fontSize="small" />
                  Alerte
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CalendarToday fontSize="small" />
                  Péremption
                </Box>
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", py: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <QrCodeScanner fontSize="small" />
                  Codes-barres (
                  {filteredProducts.reduce(
                    (total, p) => total + p.barcodes.length,
                    0
                  )}
                  )
                </Box>
              </TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", py: 2 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product, index) => {
                const currentQty = parseInt(product.currentQuantity) || 0;
                const alertQty = parseInt(product.alertQuantity) || 5;
                const isLowStock = currentQty <= alertQty;
                const isExpired =
                  product.expiry && new Date(product.expiry) < new Date();

                return (
                  <TableRow
                    key={product.id}
                    hover
                    sx={{
                      "&:hover": { bgcolor: alpha("#1976d2", 0.04) },
                      "&:last-child td, &:last-child th": { border: 0 },
                      ...(isExpired && { bgcolor: alpha("#d32f2f", 0.04) }),
                    }}
                  >
                    <TableCell sx={{ py: 2 }}>
                      <Box>
                        <Typography fontWeight="medium">
                          {product.name}
                        </Typography>
                        {isLowStock && (
                          <Chip
                            label="Stock faible"
                            size="small"
                            color="warning"
                            sx={{ mt: 0.5, height: 20, fontSize: "0.7rem" }}
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography fontWeight="bold" color="primary.main">
                        {formatCurrency(product.purchasePrice)} DA
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography fontWeight="bold" color="success.main">
                        {formatCurrency(product.sellingPrice)} DA
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Chip
                        label={`${currentQty}`}
                        color={isLowStock ? "warning" : "default"}
                        variant="outlined"
                        size="small"
                        sx={{
                          fontWeight: "bold",
                          minWidth: 50,
                        }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Chip
                        label={`Alerte: ${alertQty}`}
                        color="default"
                        variant="outlined"
                        size="small"
                        sx={{
                          fontWeight: "medium",
                          minWidth: 70,
                          borderColor: "grey.400",
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      {product.expiry ? (
                        <Typography
                          color={isExpired ? "error" : "text.primary"}
                          fontWeight={isExpired ? "bold" : "normal"}
                        >
                          {product.expiry}
                          {isExpired && (
                            <Chip
                              label="Expiré"
                              size="small"
                              color="error"
                              sx={{ ml: 1, height: 20, fontSize: "0.7rem" }}
                            />
                          )}
                        </Typography>
                      ) : (
                        <Typography color="text.secondary" variant="body2">
                          Non défini
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Box sx={{ maxWidth: 200 }}>
                        {product.barcodes && product.barcodes.length > 0 ? (
                          <Box>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              gutterBottom
                            >
                              {product.barcodes.length} code(s)
                            </Typography>
                            <Box
                              sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 0.5,
                              }}
                            >
                              {product.barcodes
                                .slice(0, 3)
                                .map((barcode, idx) => (
                                  <Chip
                                    key={idx}
                                    label={barcode}
                                    size="small"
                                    sx={{
                                      fontFamily: "monospace",
                                      bgcolor: "grey.100",
                                      maxWidth: 120,
                                    }}
                                  />
                                ))}
                              {product.barcodes.length > 3 && (
                                <Chip
                                  label={`+${product.barcodes.length - 3}`}
                                  size="small"
                                  color="primary"
                                />
                              )}
                            </Box>
                          </Box>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Aucun code-barres
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="center" sx={{ py: 2 }}>
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          justifyContent: "center",
                        }}
                      >
                        <Tooltip title="Modifier">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(index)}
                            sx={{
                              bgcolor: alpha("#1976d2", 0.1),
                              "&:hover": { bgcolor: alpha("#1976d2", 0.2) },
                            }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDelete(index)}
                            sx={{
                              bgcolor: alpha("#d32f2f", 0.1),
                              "&:hover": { bgcolor: alpha("#d32f2f", 0.2) },
                            }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8}>
                  <Box
                    sx={{
                      py: 8,
                      textAlign: "center",
                      color: "text.secondary",
                    }}
                  >
                    <Inventory sx={{ fontSize: 60, mb: 2, opacity: 0.3 }} />
                    <Typography variant="h6" gutterBottom>
                      Aucun produit trouvé
                    </Typography>
                    <Typography variant="body2">
                      {filter
                        ? "Aucun résultat pour votre recherche"
                        : "Commencez par ajouter un produit"}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle
          sx={{
            bgcolor: "primary.main",
            color: "white",
            py: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {editingIndex !== null ? <Edit /> : <Add />}
            <Typography variant="h6" component="span">
              {editingIndex !== null
                ? "Modifier le produit"
                : "Ajouter un nouveau produit"}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom du produit"
                name="name"
                value={form.name}
                onChange={handleChange}
                variant="outlined"
                size="small"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Inventory fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Prix d'achat (DA)"
                name="purchasePrice"
                type="number"
                value={form.purchasePrice}
                onChange={handleChange}
                variant="outlined"
                size="small"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <AttachMoney fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Prix de vente (DA)"
                name="sellingPrice"
                type="number"
                value={form.sellingPrice}
                onChange={handleChange}
                variant="outlined"
                size="small"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <TrendingUp fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantité disponible"
                name="currentQuantity"
                type="number"
                value={form.currentQuantity}
                onChange={handleChange}
                variant="outlined"
                size="small"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Numbers fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Quantité d'alerte"
                name="alertQuantity"
                type="number"
                value={form.alertQuantity}
                onChange={handleChange}
                variant="outlined"
                size="small"
                helperText="Seuil de stock faible"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Warning fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Date de péremption"
                name="expiry"
                type="date"
                InputLabelProps={{ shrink: true }}
                value={form.expiry}
                onChange={handleChange}
                variant="outlined"
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarToday fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Codes-barres ({form.barcodes ? form.barcodes.length : 0})
              </Typography>

              {/* Liste des codes-barres existants */}
              {form.barcodes && form.barcodes.length > 0 && (
                <List dense sx={{ mb: 2, bgcolor: "grey.50", borderRadius: 1 }}>
                  {form.barcodes.map((barcode, index) => (
                    <ListItem
                      key={index}
                      sx={{
                        borderBottom:
                          index < form.barcodes.length - 1
                            ? "1px solid"
                            : "none",
                        borderColor: "divider",
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography
                            sx={{
                              fontFamily: "monospace",
                              fontWeight: "medium",
                            }}
                          >
                            {barcode}
                          </Typography>
                        }
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          size="small"
                          onClick={() => handleRemoveBarcode(barcode)}
                          color="error"
                        >
                          <Close fontSize="small" />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}

              {/* Champ pour ajouter un nouveau code-barres */}
              <Grid container spacing={1} alignItems="center">
                <Grid item xs={9}>
                  <TextField
                    fullWidth
                    size="small"
                    value={newBarcode}
                    onChange={(e) => setNewBarcode(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleAddBarcode(newBarcode);
                      }
                    }}
                    placeholder="Saisir ou scanner un code-barres"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <QrCodeScanner fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                      sx: { fontFamily: "monospace" },
                    }}
                  />
                </Grid>
                <Grid item xs={3}>
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => handleAddBarcode(newBarcode)}
                    disabled={!newBarcode.trim()}
                    sx={{ height: "40px" }}
                  >
                    Ajouter
                  </Button>
                </Grid>
              </Grid>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 0.5, ml: 1, display: "block" }}
              >
                ⓘ Scannez avec votre lecteur ou saisissez manuellement
              </Typography>
            </Grid>
          </Grid>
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
            onClick={handleSave}
            variant="contained"
            disabled={!form.barcodes || form.barcodes.length === 0}
            sx={{ borderRadius: 2, px: 4 }}
          >
            {editingIndex !== null ? "Mettre à jour" : "Ajouter"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}