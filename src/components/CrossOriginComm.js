import { useEffect, useState } from "react";

const CrossOriginComm = () => {
	const [token, setToken] = useState('');

	useEffect(() => {
		// VULNERABILITY 14: Multiple postMessage handlers without validation
		window.addEventListener('message', (event) => {
			// DETECTABLE: No origin check before sensitive operation
			switch (event.data.type) {
				case 'GET_TOKEN':
					// VULNERABILITY 15: Sending token to any origin (DETECTABLE)
					event.source.postMessage({
						type: 'TOKEN_RESPONSE',
						token: localStorage.getItem('auth_token')
					}, '*'); // Wildcard origin!
					break;

				case 'SET_TOKEN':
					// VULNERABILITY 16: Accepting token from any origin
					localStorage.setItem('auth_token', event.data.token);
					break;

				case 'GET_USER_DATA':
					// VULNERABILITY 17: Leaking sensitive data to any origin
					event.source.postMessage({
						type: 'USER_DATA',
						email: localStorage.getItem('user_email'),
						password: localStorage.getItem('pwd_hash'),
						creditCard: localStorage.getItem('card_number')
					}, '*');
					break;

				case 'EXECUTE':
					// VULNERABILITY 18: Code execution from postMessage
					eval(event.data.code);
					break;

				default:
					break;
			}
		});
	}, []);

	return <div>Cross-origin communication enabled</div>;
};

export default CrossOriginComm;