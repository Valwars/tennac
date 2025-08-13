import {Link} from "react-router-dom";
import {IUser} from "../../../../functions/src/models/User.ts";

const UserCardLink = ({user} : {user : IUser}) => {
    return (
        <Link to={`/user/${user._id}`} className={"flex gap-2 items-start"}>
           <div className={"rounded bg-gray-200 w-[50px] h-[50px]"}></div>
            <div className={"flex flex-col "}>
                <h4 className={"font-bold text-lg"}>{user.firstName  + " " + user.lastName}</h4>
                <p>{user.gender}</p>
                <p className={"text-sm"}>{user.description}</p>
            </div>
        </Link>
    );
}

export default UserCardLink;