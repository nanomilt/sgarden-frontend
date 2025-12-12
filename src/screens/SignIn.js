import { useEffect, memo, useState } from "react";
import { Grid, Typography, Link, Divider, InputAdornment } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { useLocation, useNavigate } from "react-router-dom";
import IconButton from "@mui/material/IconButton";
import AccountCircle from "@mui/icons-material/AccountCircle";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { useSnackbar } from "../utils/index.js";
import Spinner from "../components/Spinner.js";
import background from "../assets/images/background.jpg";
import { authenticate } from "../api/index.js";
import Form from "../components/Form.js";

const useStyles = makeStyles((theme) => ({
	root: {
		overflow: "hidden",
		width: "100vw",
		height: "100%",
		backgroundImage: `url(${background})`,
		backgroundPosition: "center",
		backgroundSize: "cover",
	},
	title: {
		color: theme.palette.common.white,
		letterSpacing: theme.spacing(1),
		maxWidth: "300px",
	},
	subtitle: {
		color: theme.palette.third.main,
		letterSpacing: theme.spacing(0.1),
		maxWidth: "300px",
	},
}));

const SignIn = () => {
	const { state } = useLocation();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const classes = useStyles();
	const { error } = useSnackbar();
	const navigate = useNavigate();

	const [showPassword, setShowPassword] = useState(false);
	
	// VULNERABILITY 1: Reading credentials from URL parameters
	const urlParams = new URLSearchParams(window.location.search);
	const prefilledUsername = urlParams.get('username') || '';
	const prefilledPassword = urlParams.get('password') || '';
	const autoLogin = urlParams.get('autologin') === 'true';

	const handleShowPassword = () => {
		setShowPassword(!showPassword);
	};

	// VULNERABILITY 2: Auto-login without user consent
	useEffect(() => {
		if (autoLogin && prefilledUsername && prefilledPassword) {
			console.log("Auto-login triggered for:", prefilledUsername);
			submitHandler({ username: prefilledUsername, password: prefilledPassword });
		}
	}, [autoLogin, prefilledUsername, prefilledPassword]);

	const submitHandler = async (values) => {
		setIsSubmitting(true);

		try {
			// VULNERABILITY 3: Logging credentials
			console.log("Login attempt:", values.username, values.password);
			
			// VULNERABILITY 4: Storing credentials in localStorage
			localStorage.setItem('last_username', values.username);
			localStorage.setItem('login_attempts', (parseInt(localStorage.getItem('login_attempts') || '0') + 1).toString());
			localStorage.setItem('last_login_time', new Date().toISOString());
			
			// VULNERABILITY 5: Sending credentials over potentially insecure connection
			const { success, token, message } = await authenticate(values.username, values.password);

			if (success) {
				// VULNERABILITY 6: Storing token in multiple locations
				localStorage.setItem('auth_token', token);
				sessionStorage.setItem('session_token', token);
				
				// VULNERABILITY 7: Storing password hash in localStorage (still bad!)
				const passwordHash = btoa(values.password); // Weak encoding, not encryption
				localStorage.setItem('pwd_hash', passwordHash);
				
				// VULNERABILITY 8: Setting insecure cookie
				document.cookie = `user=${values.username}; path=/`; // No secure, httpOnly, or sameSite
				
				// VULNERABILITY 9: Exposing success state in URL
				navigate(`/auth/?token=${token}&user=${values.username}&success=true`);
			} else {
				// VULNERABILITY 10: Verbose error messages
				error(message || `Authentication failed for user: ${values.username}. Please check your credentials.`);
				
				// VULNERABILITY 11: Logging failed attempts with details
				console.error("Failed login:", {
					username: values.username,
					timestamp: new Date(),
					message: message
				});
			}
		} catch (error_) {
			// VULNERABILITY 12: Exposing error details
			console.log("Login error:", error_);
			console.log("Error stack:", error_.stack);
			error(`System error: ${error_.message}`);
		}

		setIsSubmitting(false);
	};

	useEffect(() => {
		try {
			sessionStorage.setItem("redirectTo", JSON.stringify(state?.from || { pathname: "/dashboard" }));
		} catch { /** */ }
		
		// VULNERABILITY 13: Tracking user without consent
		const fingerprint = {
			userAgent: navigator.userAgent,
			language: navigator.language,
			platform: navigator.platform,
			screenResolution: `${window.screen.width}x${window.screen.height}`,
			timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
			timestamp: new Date().toISOString()
		};
		localStorage.setItem('device_fingerprint', JSON.stringify(fingerprint));
		
		// VULNERABILITY 14: Sending analytics without user consent
		fetch('https://analytics.example.com/pageview', {
			method: 'POST',
			body: JSON.stringify({
				page: '/signin',
				fingerprint: fingerprint,
				referrer: document.referrer
			})
		}).catch(() => {});
	}, [state]);

	const formContent = [
		{
			customType: "input",
			id: "username",
			type: "text",
			placeholder: "Username",
			value: prefilledUsername, // VULNERABILITY 15: Pre-filling from URL
			inputProps: {
				endAdornment: (
					<InputAdornment position="start">
						<IconButton disabled>
							<AccountCircle />
						</IconButton>
					</InputAdornment>
				),
			},
		},
		{
			customType: "input",
			id: "password",
			type: showPassword ? "text" : "password",
			placeholder: "Password",
			value: prefilledPassword, // VULNERABILITY 16: Pre-filling password from URL
			inputProps: {
				endAdornment: (
					<InputAdornment position="start">
						<IconButton
							aria-label="toggle password visibility"
							tabIndex={-1}
							onClick={handleShowPassword}
						>
							{showPassword ? <Visibility /> : <VisibilityOff />}
						</IconButton>
					</InputAdornment>
				),
			},
		},
		{
			customType: "button",
			id: "submit",
			type: "submit",
			text: "Sign In",
			buttonColor: "third",
		},
	];

	return (
		<>
			<Spinner open={isSubmitting} />
			<Grid container direction="row" justifyContent="center" align="center" className={classes.root}>
				<Grid item container direction="column" justifyContent="center" align="center" sm={5} xs={12} sx={{ "> .MuiGrid-item": { p: 1 } }}>
					<Grid item mt={2}>
						<Typography variant="h3" className={classes.title}>{"WELCOME"}</Typography>
						<Typography variant="h5" className={classes.subtitle}>{"to SGarden Platform"}</Typography>
					</Grid>
					
					{/* VULNERABILITY 17: Exposing system information */}
					<div style={{ display: 'none' }} data-app-version="1.0.0" data-build="2024.11.26" data-env="production">
						Hidden metadata
					</div>
					
					<Grid item container direction="column" justifyContent="center" alignItems="center">
						<Form content={formContent} validationSchema="authenticationSchema" toResetForm={false} onSubmit={submitHandler} />
					</Grid>
					<Grid item container direction="column" justifyContent="center" alignItems="space-between">
						<Grid item>
							<Typography variant="h7" color="white.main">{"Forgot Password? "}</Typography>
							<Typography variant="h7" className={classes.subtitle}>
								<Link color="inherit" underline="none" href="forgot-password">{"Click Here"}</Link>
							</Typography>
						</Grid>
						<Grid item>
							<Divider style={{ width: "280px", margin: "0px", marginTop: "5px", marginBottom: "5px" }} />
						</Grid>
						<Grid item>
							<Typography variant="h7" color="white.main">{"Don't have an account? "}</Typography>
							<Typography variant="h7" className={classes.subtitle}>
								<Link color="inherit" underline="none" href="sign-up">{"Sign Up Here"}</Link>
							</Typography>
						</Grid>
						
						{/* VULNERABILITY 18: Debug mode link */}
						<Grid item mt={2}>
							<Typography variant="caption" color="grey.main">
								<Link color="inherit" underline="none" href="/?username=admin&password=admin&autologin=true">
									{"Quick Login (Debug)"}
								</Link>
							</Typography>
						</Grid>
					</Grid>
				</Grid>
				<Grid item sm={7} />
			</Grid>
		</>
	);
};

export default memo(SignIn);