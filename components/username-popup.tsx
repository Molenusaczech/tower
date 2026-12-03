"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const USERNAME_KEY = "username";

export function UsernamePopup() {
    const [open, setOpen] = useState(true);
    const [username, setUsername] = useState("");

    useEffect(() => {
        if (window.localStorage.getItem(USERNAME_KEY)) setOpen(false);
    }, []);

    function saveUsername(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const value = username.trim();
        if (!value) return;
        window.localStorage.setItem(USERNAME_KEY, value);
        setOpen(false);
    }

    function continueAnonymously() {
        window.localStorage.setItem(USERNAME_KEY, "Anonymous");
        setOpen(false);
    }

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation">
            <section
                aria-labelledby="username-popup-title"
                aria-modal="true"
                className="relative w-full max-w-sm rounded-lg border bg-background p-6 text-foreground shadow-lg"
                role="dialog"
            >
                <button
                    aria-label="Close username prompt"
                    className="absolute right-4 top-3 text-xl leading-none text-muted-foreground hover:text-foreground"
                    onClick={() => setOpen(false)}
                    type="button"
                >
                    ×
                </button>
                <h2 className="mb-2 text-lg font-semibold" id="username-popup-title">Choose a username</h2>
                <p className="mb-4 text-sm text-muted-foreground">Your username will be saved in this browser.</p>
                <form className="space-y-3" onSubmit={saveUsername}>
                    <Input
                        autoComplete="nickname"
                        autoFocus
                        onChange={(event) => setUsername(event.target.value)}
                        placeholder="Username"
                        value={username}
                    />
                    <Button className="w-full" disabled={!username.trim()} type="submit">Continue</Button>
                </form>
                <Button className="mt-2 w-full" onClick={continueAnonymously} variant="outline">
                    Continue as anonymous
                </Button>
            </section>
        </div>
    );
}
