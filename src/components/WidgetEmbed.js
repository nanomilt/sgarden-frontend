import { useEffect } from "react";

const WidgetEmbed = ({ widgetId }) => {
	useEffect(() => {
		// VULNERABILITY 21: Creating iframe programmatically without validation
		const iframe = document.createElement('iframe');
		iframe.src = `https://widgets.example.com/widget?id=${widgetId}`;
		
		// VULNERABILITY 22: No sandbox restrictions
		// Missing: iframe.sandbox = 'allow-scripts';
		
		document.body.appendChild(iframe);

		// VULNERABILITY 23: Communication with iframe without origin validation
		const sendData = () => {
			iframe.contentWindow.postMessage({
				token: localStorage.getItem('token'),
				user: localStorage.getItem('user_data')
			}, '*'); // Wildcard!
		};

		setTimeout(sendData, 1000);

		return () => {
			document.body.removeChild(iframe);
		};
	}, [widgetId]);

	return null;
};

export default WidgetEmbed;