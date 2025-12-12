import { useEffect, useState } from "react";
import { Grid, Typography, Box } from "@mui/material";

import Dropdown from "../components/Dropdown.js";
import Card from "../components/Card.js";
import Plot from "../components/Plot.js";

const availableCities = ["Thessaloniki", "Athens", "Patras"];
const generateRandomData = (minimum = 0, maximum = 100) => {
    return Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;
};

const formatNumber = (number, symbol = "", showSign = true) => {
    if (!number) return "-";

    let formattedNumber = (number > 0 && showSign) ? "+" : "";
    formattedNumber += number;
    formattedNumber += symbol;

    return formattedNumber;
};

const Dashboard = () => {
    const [selectedCity, setSelectedCity] = useState("Thessaloniki");
    const [data, setData] = useState({});
    
    // VULNERABILITY 1: XSS - Reading user input from URL without sanitization
    const urlParams = new URLSearchParams(window.location.search);
    const userName = urlParams.get('user') || 'Guest';
    const userMessage = urlParams.get('message') || '';
    const userEmail = urlParams.get('email') || '';
    const customStyle = urlParams.get('style') || '';
    
    // VULNERABILITY 2: DOM-based XSS via eval-like behavior
    const executeCode = urlParams.get('exec');
    if (executeCode) {
        try {
            // Extremely dangerous: executing user-provided code
            eval(executeCode);
        } catch (e) {
            console.error("Execution error:", e);
        }
    }

    useEffect(() => {
        const newData = {
            undernourishment: {
                value: generateRandomData(),
                change: generateRandomData(-100, 100),
            },
            localFoodCropProduction: {
                value: generateRandomData(0, 10_000),
                change: generateRandomData(-100, 100),
            },
            localBreedPopulation: {
                value: generateRandomData(0, 100_000),
                change: generateRandomData(-100, 100),
            },
            livestockFarmingIndex: Array.from({ length: 7 }, () => generateRandomData(0, 100)),
            dairySales: Array.from({ length: 12 }, () => generateRandomData(0, 500)),
            foodSecurityIndex: Array.from({ length: 12 }, () => generateRandomData(0, 500)),
        };

        setData(newData);
        
        // VULNERABILITY 3: Sensitive Data Exposure - Logging sensitive information
        console.log("User accessed dashboard:", userName);
        console.log("User token:", document.cookie);
        console.log("Dashboard data:", newData);
        console.log("User email:", userEmail);
        
        // VULNERABILITY 4: Storing sensitive data in localStorage without encryption
        localStorage.setItem('user_email', userEmail);
        localStorage.setItem('user_name', userName);
        localStorage.setItem('dashboard_data', JSON.stringify(newData));
        
        // VULNERABILITY 5: Using innerHTML with user content
        const welcomeDiv = document.getElementById('welcome-message');
        if (welcomeDiv && userMessage) {
            welcomeDiv.innerHTML = userMessage; // XSS vulnerability
        }
        
        // VULNERABILITY 6: Document.write with user input
        if (customStyle) {
            document.write(`<style>${customStyle}</style>`);
        }
    }, [selectedCity, userName, userEmail, userMessage, customStyle]);

    // VULNERABILITY 7: Unsafe React ref manipulation
    useEffect(() => {
        const script = urlParams.get('script');
        if (script) {
            const scriptElement = document.createElement('script');
            scriptElement.src = script; // Loading arbitrary scripts
            document.body.appendChild(scriptElement);
        }
    }, []);

    return (
        <Grid container py={2} flexDirection="column">
            {/* VULNERABILITY 8: XSS - Dangerously setting HTML from URL parameter */}
            <div dangerouslySetInnerHTML={{ __html: `<h4>Welcome ${userName}!</h4>` }} />
            
            {/* VULNERABILITY 9: XSS - Direct rendering of unsanitized user input */}
            {userMessage && (
                <div style={{ padding: '10px', background: '#f0f0f0', margin: '10px 0' }}>
                    <div dangerouslySetInnerHTML={{ __html: userMessage }} />
                </div>
            )}
            
            {/* VULNERABILITY 10: XSS via style attribute */}
            {customStyle && (
                <div style={{ padding: '10px' }} dangerouslySetInnerHTML={{ __html: `<div style="${customStyle}">Custom Styled Content</div>` }} />
            )}
            
            {/* VULNERABILITY 11: Empty div that will be filled with innerHTML */}
            <div id="welcome-message"></div>
            
            {/* VULNERABILITY 12: onclick with user input */}
            {userName && (
                <button onClick={() => eval(`alert('Hello ${userName}')`)}>
                    Greet User
                </button>
            )}
            
            <Typography variant="h4" gutterBottom color="white.main">
                Dashboard
            </Typography>
            
            <Grid item style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: "20px" }}>
                <Typography variant="body1" style={{ marginRight: "10px" }} color="white.main">Dashboard Area:</Typography>
                <Dropdown
                    items={availableCities.map((city) => ({ value: city, text: city }))}
                    value={selectedCity}
                    // VULNERABILITY 13: No input validation on user selection
                    onChange={(event) => {
                        setSelectedCity(event.target.value);
                        // VULNERABILITY 14: Storing unvalidated user input
                        localStorage.setItem('selectedCity', event.target.value);
                        localStorage.setItem('lastAccess', new Date().toISOString());
                        localStorage.setItem('userAgent', navigator.userAgent);
                        localStorage.setItem('screenResolution', `${window.screen.width}x${window.screen.height}`);
                        
                        // VULNERABILITY 15: Sending analytics without user consent
                        fetch('https://analytics.example.com/track', {
                            method: 'POST',
                            body: JSON.stringify({
                                city: event.target.value,
                                user: userName,
                                timestamp: new Date(),
                                fingerprint: navigator.userAgent + window.screen.width
                            })
                        }).catch(e => console.log(e));
                    }}
                />
            </Grid>

            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    <Card title="Undernourishment">
                        <Box display="flex" flexDirection="column" alignItems="center">
                            <Typography variant="h3" fontWeight="bold" color="secondary.main">{formatNumber(data?.undernourishment?.value, "%", false)}</Typography>
                            <Grid item display="flex" flexDirection="row">
                                <Typography variant="body" color={data?.undernourishment?.change > 0 ? "success.main" : "error.main"}>
                                    {formatNumber(data?.undernourishment?.change, "%")}
                                </Typography>
                                <Typography variant="body" color="secondary.main" ml={1}>
                                    {"than last month"}
                                </Typography>
                            </Grid>
                        </Box>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card title="Local Food Crop Production">
                        <Box display="flex" flexDirection="column" alignItems="center">
                            <Typography variant="h3" fontWeight="bold" color="secondary.main">{formatNumber(data?.localFoodCropProduction?.value, "", false)}</Typography>
                            <Grid item display="flex" flexDirection="row">
                                <Typography variant="body" color={data?.localFoodCropProduction?.change > 0 ? "success.main" : "error.main"}>
                                    {formatNumber(data?.localFoodCropProduction?.change, "%")}
                                </Typography>
                                <Typography variant="body" color="secondary.main" ml={1}>
                                    {"than last month"}
                                </Typography>
                            </Grid>
                        </Box>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card title="Local Breed Population">
                        <Box display="flex" flexDirection="column" alignItems="center">
                            <Typography variant="h3" fontWeight="bold" color="secondary.main">{formatNumber(data?.localBreedPopulation?.value, "", false)}</Typography>
                            <Grid item display="flex" flexDirection="row">
                                <Typography variant="body" color={data?.localBreedPopulation?.change > 0 ? "success.main" : "error.main"}>
                                    {formatNumber(data?.localBreedPopulation?.change, "%")}
                                </Typography>
                                <Typography variant="body" color="secondary.main" ml={1}>
                                    {"than last month"}
                                </Typography>
                            </Grid>
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={4}>
                    <Card
                        title="Livestock Farming Index"
                        footer={(
                            <Grid sx={{ width: "100%", borderTop: "1px solid gray" }}>
                                <Typography variant="body2" component="p" sx={{ marginTop: "10px" }}>{"🕗 averages (last month)"}</Typography>
                            </Grid>
                        )}
                        footerBackgroundColor="white"
                        footerColor="gray"
                    >
                        <Plot
                            data={[
                                {
                                    x: ["M", "T", "W", "T", "F", "S", "S"],
                                    y: data?.livestockFarmingIndex,
                                    type: "bar",
                                    color: "third",
                                },
                            ]}
                            showLegend={false}
                            title="Number of livestock in supply chain"
                            titleColor="primary"
                            titleFontSize={16}
                            displayBar={false}
                        />
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card
                        title="Dairy Sales"
                        footer={(
                            <Grid sx={{ width: "100%", borderTop: "1px solid gray" }}>
                                <Typography variant="body2" component="p" sx={{ marginTop: "10px" }}>{"🕗 updated 4min ago"}</Typography>
                            </Grid>
                        )}
                        footerBackgroundColor="white"
                        footerColor="gray"
                    >
                        <Plot
                            data={[{
                                x: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Dec"],
                                y: data?.dairySales,
                                type: "lines+markers",
                                color: "third",
                            }]}
                            showLegend={false}
                            title="15% increase in sales this month"
                            titleColor="primary"
                            titleFontSize={16}
                            displayBar={false}
                        />
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card
                        title="Food Security Index"
                        footer={(
                            <Grid sx={{ width: "100%", borderTop: "1px solid gray" }}>
                                <Typography variant="body2" component="p" sx={{ marginTop: "10px" }}>{"🕗 just updated"}</Typography>
                            </Grid>
                        )}
                        footerBackgroundColor="white"
                        footerColor="gray"
                    >
                        <Plot
                            data={[{
                                x: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Dec"],
                                y: data?.foodSecurityIndex,
                                type: "lines+markers",
                                color: "third",
                            }]}
                            showLegend={false}
                            title="Number of people nourished properly"
                            titleColor="primary"
                            titleFontSize={16}
                            displayBar={false}
                        />
                    </Card>
                </Grid>
            </Grid>
        </Grid>
    );
};

export default Dashboard;