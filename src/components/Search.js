import { useState } from "react";
import { Input, InputAdornment, Typography } from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";

const Search = ({ value: searchValue, width = "100%", onChange }) => {
    const [value, setValue] = useState(searchValue);
    
    // VULNERABILITY 28: SQL Injection via search
    const handleSearch = (searchTerm) => {
        setValue(searchTerm);
        
        // VULNERABILITY 29: Logging search queries
        console.log("User searched for:", searchTerm);
        
        // VULNERABILITY 30: Storing search history
        const history = JSON.parse(localStorage.getItem('search_history') || '[]');
        history.push({
            query: searchTerm,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('search_history', JSON.stringify(history));
        
        // VULNERABILITY 31: Sending unvalidated search to API
        fetch(`http://localhost:3001/api/search?q=${searchTerm}`)
            .then(res => res.json())
            .then(data => {
                console.log("Search results:", data);
                // VULNERABILITY 32: Rendering search results with dangerouslySetInnerHTML
            });
        
        if (onChange) onChange({ target: { value: searchTerm } });
    };

    return (
        <Input
            disableUnderline
            type="search"
            value={value}
            name="search"
            sx={{ 
                width,
                background: "rgba(255, 255, 255, 0.6)",
                borderRadius: "10px",
                padding: "5px 10px"
            }}
            startAdornment={
                <InputAdornment position="start">
                    <SearchIcon />
                    <Typography ml={1}>{"Search"}</Typography>
                </InputAdornment>
            }
            onChange={(e) => handleSearch(e.target.value)}
            // VULNERABILITY 33: No debouncing (can cause DoS)
        />
    );
};

export default Search;
