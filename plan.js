const pieces = [];

const sheetWidth = 2250;
const sheetHeight = 1600;

const widthInput = document.getElementById("widthInput");
const heightInput = document.getElementById("heightInput");
const addButton = document.getElementById("addButton");

const piecesList = document.getElementById("piecesList");
const cuttingPlan = document.getElementById("cuttingPlan");


/*
    ADĂUGARE PIESĂ
*/

addButton.addEventListener("click", addPiece);

widthInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addPiece();
    }
});

heightInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addPiece();
    }
});


function addPiece() {

    const width = parseNumber(widthInput.value);
    const height = parseNumber(heightInput.value);

    if (
        width === null ||
        height === null ||
        width <= 0 ||
        height <= 0
    ) {
        return;
    }

    pieces.push({
        id: Date.now() + Math.random(),
        width: width,
        height: height
    });

    widthInput.value = "";
    heightInput.value = "";

    renderPieces();
    renderCuttingPlan();
}


/*
    TRANSFORMARE TEXT → NUMĂR
*/

function parseNumber(value) {

    if (!value) {
        return null;
    }

    const normalized = value
        .trim()
        .replace(",", ".");

    const number = Number(normalized);

    if (!Number.isFinite(number)) {
        return null;
    }

    return number;
}


/*
    LISTA CU PIESE
*/

function renderPieces() {

    piecesList.innerHTML = "";

    pieces.forEach((piece, index) => {

        const row = document.createElement("div");

        row.className = "piece-row";


        const name = document.createElement("div");

        name.className = "piece-name";

        name.textContent =
            `${Math.round(piece.width)} × ${Math.round(piece.height)} mm`;


        const unit = document.createElement("div");

        unit.className = "piece-unit";

        unit.textContent = "mm";


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";

        deleteButton.textContent = "Șterge";


        deleteButton.addEventListener("click", function() {

            pieces.splice(index, 1);

            renderPieces();
            renderCuttingPlan();

        });


        row.appendChild(name);
        row.appendChild(unit);
        row.appendChild(deleteButton);

        piecesList.appendChild(row);

    });
}


/*
    CALCULAREA POZIȚIILOR
     
    Aceasta este partea importantă.

    Pentru fiecare piesă:
    
    - dacă încape pe rândul actual,
      este pusă lângă piesa precedentă;

    - dacă nu încape,
      trecem pe următorul rând;

    - rowHeight reprezintă cea mai înaltă
      piesă din rândul respectiv.
*/

function calculatePositions() {

    const positions = [];

    let currentX = 0;
    let currentY = 0;

    let rowHeight = 0;


    for (const piece of pieces) {

        /*
            Dacă piesa este mai lată decât foaia,
            nu poate fi pusă în mod normal.
        */

        if (piece.width > sheetWidth) {

            positions.push({
                piece: piece,
                x: 0,
                y: currentY,
                fits: false
            });

            continue;
        }


        /*
            Dacă piesa nu mai încape pe rândul actual,
            începem un rând nou.
        */

        if (
            currentX > 0 &&
            currentX + piece.width > sheetWidth
        ) {

            currentX = 0;

            currentY += rowHeight;

            rowHeight = 0;
        }


        /*
            Salvăm poziția piesei.
        */

        positions.push({
            piece: piece,
            x: currentX,
            y: currentY,
            fits:
                currentY + piece.height <= sheetHeight
        });


        /*
            Mutăm poziția X pentru următoarea piesă.
        */

        currentX += piece.width;


        /*
            Reținem cea mai mare înălțime
            din rândul actual.
        */

        rowHeight = Math.max(
            rowHeight,
            piece.height
        );

    }


    return positions;
}


/*
    DESENAREA PLANULUI
*/

function renderCuttingPlan() {

    cuttingPlan.innerHTML = "";


    if (pieces.length === 0) {
        return;
    }


    const containerWidth =
        cuttingPlan.clientWidth;


    const containerHeight =
        cuttingPlan.clientHeight;


    /*
        Calculăm scala astfel încât
        foaia 2250 × 1600 să încapă
        în zona disponibilă.
    */

    const scale = Math.min(
        containerWidth / sheetWidth,
        containerHeight / sheetHeight
    );


    /*
        Dimensiunile vizuale ale foii.
    */

    const visualWidth =
        sheetWidth * scale;

    const visualHeight =
        sheetHeight * scale;


    /*
        Creăm foaia.
    */

    const sheet =
        document.createElement("div");

    sheet.className = "sheet";

    sheet.style.width =
        `${visualWidth}px`;

    sheet.style.height =
        `${visualHeight}px`;


    /*
        Calculăm pozițiile tuturor pieselor.
    */

    const positions =
        calculatePositions();


    /*
        Desenăm piesele.
    */

    positions.forEach(position => {

        const piece =
            position.piece;


        const element =
            document.createElement("div");


        element.className = "piece";


        /*
            Dimensiunea piesei.
        */

        element.style.width =
            `${piece.width * scale}px`;

        element.style.height =
            `${piece.height * scale}px`;


        /*
            Poziția piesei.
        */

        element.style.left =
            `${position.x * scale}px`;

        element.style.top =
            `${position.y * scale}px`;


        /*
            Textul din piesă.
        */

        const text =
            document.createElement("span");

        text.textContent =
            `${Math.round(piece.width)} × ${Math.round(piece.height)}`;


        element.appendChild(text);

        sheet.appendChild(element);

    });


    cuttingPlan.appendChild(sheet);
}


/*
    REDESENARE CÂND SE SCHIMBĂ
    DIMENSIUNEA FERESTREI
*/

window.addEventListener(
    "resize",
    renderCuttingPlan
);


/*
    DESENARE INIȚIALĂ
*/

renderPieces();
renderCuttingPlan();