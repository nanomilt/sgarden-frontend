import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";

const MessageHandler = () => {
	const [messages, setMessages] = useState([]);

	useEffect(() => {
		// VULNERABILITY 11: postMessage listener without origin check (DETECTABLE)
		const handleMessage = (event) => {
			// NO ORIGIN VALIDATION - Scanners detect this!
			// Missing: if (event.origin !== 'https://trusted.com') return;

			setMessages(prev => [...prev, {
				origin: event.origin,
				data: event.data,
				timestamp: new Date()
			}]);

			// VULNERABILITY 12: Acting on messages from any origin
			if (event.data.command === 'executeAction') {
				// Executing commands from untrusted origins
				eval(event.data.code); // Double vulnerability!
			}
		};

		window.addEventListener('message', handleMessage);
		return () => window.removeEventListener('message', handleMessage);
	}, []);

	// VULNERABILITY 13: Sending messages to wildcard origin (DETECTABLE)
	const sendMessage = (data) => {
		window.parent.postMessage(data, '*'); // Wildcard!
	};

	return (
		<Box>
			<Typography>Received Messages:</Typography>
			{messages.map((msg, idx) => (
				<div key={idx}>
					From: {msg.origin} - {JSON.stringify(msg.data)}
				</div>
			))}
		</Box>
	);
};

export default MessageHandler;