
// AttendX - Attendance Management System

var KEY = "records";
var REQUIRED = 75;

// Function to get saved subjects
function getRecords() {
    var data = sessionStorage.getItem(KEY);

    if (data == null) {
        return [];
    }

    return JSON.parse(data);
}

// Function to save subjects
function saveRecords(records) {
    sessionStorage.setItem(KEY, JSON.stringify(records));
}

// Function to calculate attendance percentage
function getPercent(attended, total) {
    return (attended / total) * 100;
}

// Function to check attendance status
function isSafe(attended, total) {
    if (getPercent(attended, total) >= REQUIRED) {
        return true;
    } else {
        return false;
    }
}


// ------------------------------------
// PAGE 1: ADD / UPDATE SUBJECT
// ------------------------------------

var form = document.getElementById("subject-form");

if (form != null) {

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        var subject = document.getElementById("subject").value;
        var attended = Number(document.getElementById("attended").value);
        var total = Number(document.getElementById("total").value);
        var message = document.getElementById("form-message");

        subject = subject.trim();

        // Checking input values
        if (subject == "") {
            message.innerHTML = "Please enter subject name.";
            return;
        }

        if (total <= 0 || total % 1 != 0) {
            message.innerHTML = "Enter a valid total number of classes.";
            return;
        }

        if (attended < 0 || attended > total || attended % 1 != 0) {
            message.innerHTML = "Enter valid attended classes.";
            return;
        }

        var records = getRecords();
        var found = false;

        // Checking if subject already exists
        for (var i = 0; i < records.length; i++) {

            if (records[i].subject.toLowerCase() == subject.toLowerCase()) {

                records[i].attended = attended;
                records[i].total = total;

                found = true;
                break;
            }
        }

        // Adding a new subject
        if (found == false) {

            var newSubject = {
                subject: subject,
                attended: attended,
                total: total
            };

            records.push(newSubject);
            message.innerHTML = "Subject added successfully.";

        } else {
            message.innerHTML = "Subject updated successfully.";
        }

        saveRecords(records);

        form.reset();

    });

    form.addEventListener("reset", function() {
        document.getElementById("form-message").innerHTML = "";
    });
}


// ------------------------------------
// PAGE 2: ATTENDANCE REPORT
// ------------------------------------

var reportList = document.getElementById("report-list");

if (reportList != null) {

    var records = getRecords();

    if (records.length == 0) {

        reportList.innerHTML = "No subjects added yet.";

    } else {

        var table = document.createElement("table");

        // Creating table heading
        var heading = document.createElement("tr");

        var headings = [
            "Subject",
            "Attended",
            "Total",
            "Percentage",
            "Cutoff",
            "Status"
        ];

        for (var i = 0; i < headings.length; i++) {

            var th = document.createElement("th");
            th.innerHTML = headings[i];
            heading.appendChild(th);
        }

        table.appendChild(heading);

        // Displaying subject details
        for (var i = 0; i < records.length; i++) {

            var row = document.createElement("tr");

            var percent = getPercent(
                records[i].attended,
                records[i].total
            );

            var status;

            if (isSafe(records[i].attended, records[i].total)) {
                status = "SAFE";
                row.className = "safe";
            } else {
                status = "AT RISK";
                row.className = "risk";
            }

            var values = [
                records[i].subject,
                records[i].attended,
                records[i].total,
                percent.toFixed(1) + "%",
                REQUIRED + "%",
                status
            ];

            for (var j = 0; j < values.length; j++) {

                var td = document.createElement("td");
                td.textContent = values[j];
                row.appendChild(td);
            }

            table.appendChild(row);
        }

        reportList.appendChild(table);
    }
}


// ------------------------------------
// PAGE 3: ATTENDANCE PREDICTION
// ------------------------------------

var picker = document.getElementById("predict-subject");

if (picker != null) {

    var records = getRecords();
    var result = document.getElementById("result");

    if (records.length == 0) {

        document.getElementById("predict-field").innerHTML =
            "No subjects added yet.";

        result.innerHTML = "";

    } else {

        // Adding subjects to dropdown
        for (var i = 0; i < records.length; i++) {

            var option = document.createElement("option");

            option.value = i;
            option.textContent = records[i].subject;

            picker.appendChild(option);
        }

        // Function to calculate prediction
        function showPrediction() {

            var index = picker.value;

            var attended = records[index].attended;
            var total = records[index].total;
            var subject = records[index].subject;

            var percent = getPercent(attended, total);

            var heading = "";
            var detail = "";

            if (isSafe(attended, total)) {

                // Calculate classes that can be skipped
                var skip = Math.floor(
                    (100 * attended - REQUIRED * total) / REQUIRED
                );

                if (skip > 0) {

                    heading = "You can skip " + skip + " more classes.";

                    var newTotal = total + skip;

                    var newPercent = getPercent(attended, newTotal);

                    detail = "Your attendance will be " +
                             newPercent.toFixed(1) + "%.";

                } else {

                    heading = "You cannot skip any more classes.";

                    detail = "Attend every upcoming class.";
                }

            } else {

                // Calculate classes that must be attended
                var needed = Math.ceil(
                    (REQUIRED * total - 100 * attended) /
                    (100 - REQUIRED)
                );

                heading = "You must attend the next " +
                          needed + " classes.";

                var newAttended = attended + needed;
                var newTotal = total + needed;

                var newPercent = getPercent(newAttended, newTotal);

                detail = "Your attendance will become " +
                         newPercent.toFixed(1) + "%.";
            }

            // Displaying result
            result.innerHTML = "";

            var title = document.createElement("h3");
            title.textContent = subject;

            var current = document.createElement("p");
            current.textContent = "Current Attendance: " +
                                  percent.toFixed(1) + "%";

            var prediction = document.createElement("p");
            prediction.textContent = heading;

            var information = document.createElement("p");
            information.textContent = detail;

            result.appendChild(title);
            result.appendChild(current);
            result.appendChild(prediction);
            result.appendChild(information);
        }

        // Showing prediction for selected subject
        picker.addEventListener("change", showPrediction);

        showPrediction();
    }
}
