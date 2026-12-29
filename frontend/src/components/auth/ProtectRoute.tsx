import {Component} from 'react';
import {Outlet} from "react-router";

class ProtectRoute extends Component {
    render() {
        return (
            <Outlet>
                
            </Outlet>
        );
    }
}

export default ProtectRoute;