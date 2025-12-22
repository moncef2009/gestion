import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Grid,
  Tooltip,
} from "@mui/material";
import { Add, GetApp, Delete } from "@mui/icons-material";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  Table as WordTable,
  TableCell as WordTableCell,
  TableRow as WordTableRow,
  WidthType,
} from "docx";

export default function SalesHistoryPage() {
  const [sales, setSales] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [addedAmount, setAddedAmount] = useState(0);

  useEffect(() => {
    const storedSales = localStorage.getItem("sales");
    if (storedSales) {
      const parsedSales = JSON.parse(storedSales);
      const validatedSales = parsedSales.map((sale) => ({
        totalBenefit: sale.totalBenefit || 0,
        totalCost: sale.totalCost || 0,
        ...sale,
      }));
      setSales(validatedSales);
    }
  }, []);

  const filteredSales = sales.filter((s) => {
    const saleDate = new Date(s.date);

    if (filterStatus && s.statu !== filterStatus) return false;

    const start = startDate ? new Date(startDate) : null;
    if (start) start.setHours(0, 0, 0, 0);

    const end = endDate ? new Date(endDate) : null;
    if (end) end.setHours(23, 59, 59, 999);

    if (start && saleDate < start) return false;
    if (end && saleDate > end) return false;

    return true;
  });

  // Calcul des totaux pour la période
  const periodTotals = filteredSales.reduce(
    (totals, sale) => {
      return {
        totalSales: totals.totalSales + (sale.total || 0),
        totalPaid: totals.totalPaid + (sale.payed || 0),
        totalRemaining:
          totals.totalRemaining + ((sale.total || 0) - (sale.payed || 0)),
        totalBenefit: totals.totalBenefit + (sale.totalBenefit || 0),
        totalCost: totals.totalCost + (sale.totalCost || 0),
        saleCount: totals.saleCount + 1,
      };
    },
    {
      totalSales: 0,
      totalPaid: 0,
      totalRemaining: 0,
      totalBenefit: 0,
      totalCost: 0,
      saleCount: 0,
    }
  );

  const handleAddPayment = (sale) => {
    setSelectedSale(sale);
    setAddedAmount(0);
    setOpenDialog(true);
  };

  const handleSavePayment = () => {
    if (!selectedSale) return;

    const maxAddable = selectedSale.total - selectedSale.payed;
    const amountToAdd = Math.min(parseFloat(addedAmount) || 0, maxAddable);

    const updatedSales = sales.map((s) => {
      if (
        s.date === selectedSale.date &&
        s.buyerName === selectedSale.buyerName
      ) {
        const newPayed = s.payed + amountToAdd;
        let newStatus = "non-payer";
        if (newPayed >= s.total) newStatus = "completement payer";
        else if (newPayed > 0) newStatus = "partiellement payer";
        return { ...s, payed: newPayed, statu: newStatus };
      }
      return s;
    });

    setSales(updatedSales);
    localStorage.setItem("sales", JSON.stringify(updatedSales));
    setOpenDialog(false);
  };

  const handleDeleteSale = (saleToDelete) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette vente ?")) {
      const updatedSales = sales.filter(
        (s) =>
          !(
            s.date === saleToDelete.date &&
            s.buyerName === saleToDelete.buyerName
          )
      );
      setSales(updatedSales);
      localStorage.setItem("sales", JSON.stringify(updatedSales));
    }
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

  const exportToWord = async () => {
    const tableRows = [
      new WordTableRow({
        children: [
          new WordTableCell({
            children: [new Paragraph("Date")],
            width: { size: 1500, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Acheteur")],
            width: { size: 2000, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Produits")],
            width: { size: 3000, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Total")],
            width: { size: 1200, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Bénéfice")],
            width: { size: 1200, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Payé")],
            width: { size: 1200, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Reste à payer")],
            width: { size: 1200, type: WidthType.DXA },
          }),
          new WordTableCell({
            children: [new Paragraph("Statut")],
            width: { size: 1500, type: WidthType.DXA },
          }),
        ],
      }),
      ...filteredSales.map(
        (s) =>
          new WordTableRow({
            children: [
              new WordTableCell({
                children: [
                  new Paragraph(new Date(s.date).toLocaleDateString()),
                ],
              }),
              new WordTableCell({
                children: [new Paragraph(s.buyerName || "Anonyme")],
              }),
              new WordTableCell({
                children: [
                  new Paragraph(
                    s.products
                      ?.map((p) => `${p.name} (${p.quantity}x)`)
                      .join(", ") || ""
                  ),
                ],
              }),
              new WordTableCell({
                children: [new Paragraph(`${s.total?.toFixed(2) || 0} DA`)],
              }),
              new WordTableCell({
                children: [
                  new Paragraph(`${s.totalBenefit?.toFixed(2) || 0} DA`),
                ],
              }),
              new WordTableCell({
                children: [new Paragraph(`${s.payed?.toFixed(2) || 0} DA`)],
              }),
              new WordTableCell({
                children: [
                  new Paragraph(
                    `${((s.total || 0) - (s.payed || 0)).toFixed(2)} DA`
                  ),
                ],
              }),
              new WordTableCell({ children: [new Paragraph(s.statu)] }),
            ],
          })
      ),
      // Ligne des totaux
      new WordTableRow({
        children: [
          new WordTableCell({
            children: [new Paragraph("TOTAUX")],
            columnSpan: 3,
          }),
          new WordTableCell({
            children: [
              new Paragraph(`${periodTotals.totalSales.toFixed(2)} DA`),
            ],
          }),
          new WordTableCell({
            children: [
              new Paragraph(`${periodTotals.totalBenefit.toFixed(2)} DA`),
            ],
          }),
          new WordTableCell({
            children: [
              new Paragraph(`${periodTotals.totalPaid.toFixed(2)} DA`),
            ],
          }),
          new WordTableCell({
            children: [
              new Paragraph(`${periodTotals.totalRemaining.toFixed(2)} DA`),
            ],
          }),
          new WordTableCell({
            children: [new Paragraph(`${periodTotals.saleCount} ventes`)],
          }),
        ],
      }),
    ];

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: "Historique des ventes",
              heading: "Heading1",
            }),
            new Paragraph({
              text: `Période : ${startDate || "Début"} à ${endDate || "Fin"}`,
            }),
            new WordTable({ rows: tableRows }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(
      blob,
      `historique_ventes_${new Date().toISOString().split("T")[0]}.docx`
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Historique des ventes
      </Typography>

      <Card sx={{ mb: 3, p: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField
              select
              fullWidth
              label="Filtrer par statut"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              size="small"
            >
              <MenuItem value="">Tous les statuts</MenuItem>
              <MenuItem value="non-payer">Non payé</MenuItem>
              <MenuItem value="partiellement payer">
                Partiellement payé
              </MenuItem>
              <MenuItem value="completement payer">Completement payé</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Date début"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Date fin"
              type="date"
              size="small"
              InputLabelProps={{ shrink: true }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<GetApp />}
              onClick={exportToWord}
              sx={{ height: "40px" }}
            >
              Exporter Word
            </Button>
          </Grid>
        </Grid>
      </Card>

      <TableContainer component={Paper} elevation={2}>
        <Table>
          <TableHead sx={{ backgroundColor: "primary.main" }}>
            <TableRow>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                Date
              </TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                Acheteur
              </TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                Produits
              </TableCell>
              <TableCell
                sx={{ color: "white", fontWeight: "bold" }}
                align="right"
              >
                Total
              </TableCell>
              <TableCell
                sx={{ color: "white", fontWeight: "bold" }}
                align="right"
              >
                Bénéfice
              </TableCell>
              <TableCell
                sx={{ color: "white", fontWeight: "bold" }}
                align="right"
              >
                Payé
              </TableCell>
              <TableCell
                sx={{ color: "white", fontWeight: "bold" }}
                align="right"
              >
                Reste à payer
              </TableCell>
              <TableCell sx={{ color: "white", fontWeight: "bold" }}>
                Statut
              </TableCell>
              <TableCell
                sx={{ color: "white", fontWeight: "bold" }}
                align="center"
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    Aucune vente trouvée pour les critères sélectionnés
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              <>
                {filteredSales.map((sale, index) => {
                  const remaining = (sale.total || 0) - (sale.payed || 0);
                  const benefit = sale.totalBenefit || 0;

                  return (
                    <TableRow key={index} hover>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(sale.date)}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="medium">
                          {sale.buyerName || "Anonyme"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Tooltip
                          title={sale.products
                            ?.map((p) => `${p.name} (${p.quantity}x)`)
                            .join(", ")}
                        >
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{ maxWidth: 200 }}
                          >
                            {sale.products
                              ?.slice(0, 2)
                              .map((p) => `${p.name} (${p.quantity}x)`)
                              .join(", ")}
                            {sale.products?.length > 2 && "..."}
                          </Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold" color="primary">
                          {sale.total?.toFixed(2)} DA
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography fontWeight="bold" color="success.main">
                          {benefit.toFixed(2)} DA
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography color="text.secondary">
                          {sale.payed?.toFixed(2)} DA
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          fontWeight={remaining > 0 ? "bold" : "normal"}
                          color={remaining > 0 ? "error" : "success"}
                        >
                          {remaining.toFixed(2)} DA
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={sale.statu}
                          color={getStatusColor(sale.statu)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            justifyContent: "center",
                          }}
                        >
                          {(sale.statu === "non-payer" ||
                            sale.statu === "partiellement payer") && (
                            <Tooltip title="Ajouter paiement">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleAddPayment(sale)}
                              >
                                <Add fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteSale(sale)}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {/* Ligne des totaux */}
                <TableRow
                  sx={{
                    backgroundColor: "grey.100",
                    "&:hover": { backgroundColor: "grey.200" },
                  }}
                >
                  <TableCell colSpan={3} align="center">
                    <Typography variant="h6" fontWeight="bold">
                      TOTAUX DE LA PÉRIODE
                    </Typography>
                    <Typography variant="caption">
                      {periodTotals.saleCount} ventes
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="h6" fontWeight="bold" color="primary">
                      {periodTotals.totalSales.toFixed(2)} DA
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      color="success.main"
                    >
                      {periodTotals.totalBenefit.toFixed(2)} DA
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="h6" color="text.secondary">
                      {periodTotals.totalPaid.toFixed(2)} DA
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="h6" fontWeight="bold" color="error">
                      {periodTotals.totalRemaining.toFixed(2)} DA
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label="RÉSUMÉ" color="primary" variant="outlined" />
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog pour ajouter paiement */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Ajouter un paiement</DialogTitle>
        <DialogContent>
          {selectedSale && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Client:
                  </Typography>
                  <Typography fontWeight="medium">
                    {selectedSale.buyerName || "Anonyme"}
                  </Typography>
                </Grid>

                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Total:
                  </Typography>
                  <Typography fontWeight="bold">
                    {selectedSale.total?.toFixed(2)} DA
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">
                    Déjà payé:
                  </Typography>
                  <Typography>{selectedSale.payed?.toFixed(2)} DA</Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Reste à payer:
                  </Typography>
                  <Typography color="error" fontWeight="bold">
                    {(selectedSale.total - selectedSale.payed).toFixed(2)} DA
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Montant à ajouter"
                    value={addedAmount}
                    onChange={(e) => {
                      const maxAddable =
                        selectedSale.total - selectedSale.payed;
                      let value = parseFloat(e.target.value) || 0;
                      if (value > maxAddable) value = maxAddable;
                      setAddedAmount(value);
                    }}
                    inputProps={{
                      min: 0,
                      max: selectedSale.total - selectedSale.payed,
                      step: 0.01,
                    }}
                    sx={{ mt: 2 }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annuler</Button>
          <Button
            onClick={handleSavePayment}
            variant="contained"
            disabled={addedAmount <= 0}
          >
            Valider le paiement
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
