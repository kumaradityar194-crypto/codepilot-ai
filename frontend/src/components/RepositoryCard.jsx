import React from "react";

const RepositoryCard = ({
    title,
    description,
    onClick,
}) => {

    return (

        <div

            onClick={onClick}

            className="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-2xl hover:-translate-y-2 duration-300"

        >

            <h2 className="text-xl font-bold mb-3">

                {title}

            </h2>

            <p>

                {description}

            </p>

        </div>

    );

};

export default RepositoryCard;