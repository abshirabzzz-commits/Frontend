"use client";
import React from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    // Define routes where Navbar and Footer should be hidden
    const isAuthPage = pathname === "/login" || pathname === "/signup";

    return (
        <div className="flex flex-col min-h-screen">
            {!isAuthPage && <Navbar />}
            <main className="flex-1">
                {children}
            </main>
            {!isAuthPage && <Footer />}
        </div>
    );
}
