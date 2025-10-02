import OrderSidebar from "@/components/order/OrderSidebar";
import OrderSummary from "@/components/order/OrderSummary";
import Header from "@/components/ui/Header";
import Notification from "@/components/ui/Notification";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Prestamos LSC UABC",
    description: "Sistema de prestamos LSC UABC",
    keywords: ["Prestamos", "LSC", "UABC"],
}

const OrderLayout = ({ children, }: Readonly<{ children: React.ReactNode; }>) => {

    return (
        <>
            <div className="md:flex">
                
                <OrderSidebar />

                <main className="md:flex-1 md:h-screen md:overflow-y-auto p-5">
                    {children}
                </main>

                <OrderSummary />
            </div>
            <Notification />
        </>
    )


}


export default OrderLayout;