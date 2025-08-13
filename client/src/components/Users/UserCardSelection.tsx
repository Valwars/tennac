
const UserCardButton = () => {
    return (
        <button
            onClick={() => console.log("Clic sur le bouton")}
            type={"button"}
            className={"flex gap-2 items-start text-left"}>
            <div className={"rounded bg-gray-200 w-[45px] h-[45px]"}></div>
            <div>
                <h4 className={"font-bold text-lg"}>Rafeal Nadal</h4>
                <p className={"text-sm"}>(Vous)</p>
            </div>
        </button>
    );
}

export default UserCardButton;