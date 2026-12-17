import { useState } from "react";

export default function useSaved(key, start) {
    const [value, setValue] = useState(() => {
        return JSON.parse(localStorage.getItem(key)) ?? start;
    });

    const save = (next) => {
        setValue(next);
        localStorage.setItem(key, JSON.stringify(next));
    };

    return [value, save];
}