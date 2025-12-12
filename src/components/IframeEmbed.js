import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";

const IframeEmbed = () => {
	const [externalContent, setExternalContent] = useState('');

	// VULNERABILITY 6: Loading external content in iframe without validation
	useEffect(() => {
		const urlParams = new URLSearchParams(window.location.search);
		const embedUrl = urlParams.get('embed');
		
		if (embedUrl) {
			// DETECTABLE: No URL validation before embedding
			setExternalContent(embedUrl);
		}

		// VULNERABILITY 7: No frame-busting code
		// Should check: if (window.self !== window.top) { ... }

		// VULNERABILITY 8: Listening to postMessage without origin check
		window.addEventListener('message', (event) => {
			// DETECTABLE: No origin validation
			if (event.data.content) {
				setExternalContent(event.data.content);
			}
		});
	}, []);

	return (
		<Box>
			<Typography>External Content:</Typography>
			{/* VULNERABILITY 9: Embedding unvalidated external content */}
			{externalContent && (
				<iframe
					src={externalContent}
					width="100%"
					height="500px"
					title="External Content"
					sandbox="allow-scripts allow-same-origin"
					// VULNERABILITY 10: Permissive sandbox
				/>
			)}
		</Box>
	);
};

export default IframeEmbed;