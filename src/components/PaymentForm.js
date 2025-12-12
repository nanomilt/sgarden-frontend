import { useState } from "react";
import { Grid, TextField, Button } from "@mui/material";

const PaymentForm = () => {
    const [cardNumber, setCardNumber] = useState('');
    const [cvv, setCvv] = useState('');
    const [expiry, setExpiry] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // VULNERABILITY 17: Logging credit card information
        console.log("Payment info:", { cardNumber, cvv, expiry });
        
        // VULNERABILITY 18: Storing credit card info in localStorage
        localStorage.setItem('card_number', cardNumber);
        localStorage.setItem('cvv', cvv);
        localStorage.setItem('expiry', expiry);
        
        // VULNERABILITY 19: Sending credit card over HTTP (no HTTPS enforcement)
        // VULNERABILITY 20: No PCI DSS compliance
        fetch('http://localhost:3001/api/payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardNumber, cvv, expiry })
        }).then(res => res.json())
          .then(data => console.log("Payment response:", data))
          .catch(err => console.error("Payment error:", err));
    };

    return (
        <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
                {/* VULNERABILITY 21: No input masking for sensitive data */}
                <Grid item xs={12}>
                    <TextField
                        label="Card Number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        // VULNERABILITY 22: No autocomplete="off"
                        fullWidth
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="CVV"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        fullWidth
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="Expiry (MM/YY)"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        fullWidth
                    />
                </Grid>
                <Grid item xs={12}>
                    <Button type="submit" variant="contained">
                        Submit Payment
                    </Button>
                </Grid>
            </Grid>
        </form>
    );
};

export default PaymentForm;