import {Toaster} from "sonner";
import {BrowserRouter, Routes, Route} from "react-router";
import {ChatAppPage, LoginPage, RegisterPage} from "@/pages";
import { ProtectRoute } from 'components';

function App() {

    return (
        <>
            <Toaster richColors position={"top-right"}/>

            <BrowserRouter>
                <Routes>
                    {/*    public routes */}
                    <Route
                        path={"/register"}
                        element={<RegisterPage/>}
                    />

                    <Route
                        path={"/login"}
                        element={<LoginPage/>}
                    />

                    {/*    private routes */}
                    <Route
                        element={<ProtectRoute/>}
                    >
                        <Route
                            path={"/"}
                            element={<ChatAppPage/>}
                        />
                    </Route>
                </Routes>
            </BrowserRouter>
        </>
    )
}

export default App
