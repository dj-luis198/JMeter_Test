/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.65824782951854, "KoPercent": 1.3417521704814523};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8329952670723462, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/cb379256-d99e-439d-ac87-242fd704d0e4"], "isController": false}, {"data": [0.4807692307692308, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=09a4c6e5-432a-4ebd-83b7-31933a310cdf"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a79de7f1-ddd9-4585-9a4e-571d4ddfadee"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/acd67cd0-948f-4a6c-8c42-1878b3da7969"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5d2da9af-2485-479f-a0e0-7070586ad6e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f04b0d48-afe7-47ba-b314-bb6dd56915fc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f28fbbda-105b-404f-8a3c-4e171d596c61"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=682807cc-c561-42e2-b98f-38bdd547c7f0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fd2cb4c9-f5fd-4095-9688-b8423bacf49e"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.2, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8d41a3e8-bf06-4d43-b5f0-5547fb3cb7e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/37cbaacd-b281-4aeb-add5-e8ca08c25d1f"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b90533af-d9d6-477e-b90f-a1b6c1c8ddc2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7d9477d5-c422-4588-ba53-83e173a85223"], "isController": false}, {"data": [0.41304347826086957, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f28fbbda-105b-404f-8a3c-4e171d596c61"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=acd67cd0-948f-4a6c-8c42-1878b3da7969"], "isController": false}, {"data": [0.8461538461538461, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/75421635-a801-484f-8f78-ca3e4f89651f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/bb5e8534-5c97-4678-9de1-1507cb4922b5"], "isController": false}, {"data": [0.41304347826086957, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cb379256-d99e-439d-ac87-242fd704d0e4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.475, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1322688f-0afc-423c-9672-409c16786f47"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/682807cc-c561-42e2-b98f-38bdd547c7f0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/09a4c6e5-432a-4ebd-83b7-31933a310cdf"], "isController": false}, {"data": [0.4098360655737705, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fd2cb4c9-f5fd-4095-9688-b8423bacf49e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8365384615384616, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9454022988505747, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b90533af-d9d6-477e-b90f-a1b6c1c8ddc2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=37cbaacd-b281-4aeb-add5-e8ca08c25d1f"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8d41a3e8-bf06-4d43-b5f0-5547fb3cb7e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5d2da9af-2485-479f-a0e0-7070586ad6e7"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a79de7f1-ddd9-4585-9a4e-571d4ddfadee"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7d9477d5-c422-4588-ba53-83e173a85223"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=75421635-a801-484f-8f78-ca3e4f89651f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1267, 17, 1.3417521704814523, 268.0071033938441, 81, 2513, 92.0, 667.2, 824.5999999999999, 1131.3599999999985, 4.960340764056909, 677.6613352546335, 3.617719301529602], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/Account/v1/User/cb379256-d99e-439d-ac87-242fd704d0e4", 3, 0, 0.0, 334.0, 205, 415, 382.0, 415.0, 415.0, 415.0, 0.026362038664323375, 0.02643927119947276, 0.016905343804920914], "isController": false}, {"data": ["see books", 52, 0, 0.0, 1226.3461538461534, 986, 1670, 1194.0, 1449.6000000000001, 1532.7999999999993, 1670.0, 0.23658193696911242, 284.68889759641854, 1.163271535780743], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=09a4c6e5-432a-4ebd-83b7-31933a310cdf", 1, 0, 0.0, 447.0, 447, 447, 447.0, 447.0, 447.0, 447.0, 2.237136465324385, 0.4041701621923937, 1.5424007270693512], "isController": false}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 606.3571428571428, 85, 1396, 490.5, 1247.5, 1396.0, 1396.0, 0.0806121920182414, 0.015221624148533723, 0.054515569309211094], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 606.3571428571428, 85, 1396, 490.5, 1247.5, 1396.0, 1396.0, 0.07930843048616068, 0.014975440940711283, 0.05363387510904909], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a79de7f1-ddd9-4585-9a4e-571d4ddfadee", 1, 0, 0.0, 418.0, 418, 418, 418.0, 418.0, 418.0, 418.0, 2.3923444976076556, 0.4322106758373206, 1.6494093899521531], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 103.11764705882354, 81, 255, 84.0, 251.0, 255.0, 255.0, 0.08544259262982248, 0.022862568731026718, 0.04872897860919563], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 85.1764705882353, 81, 93, 85.0, 89.0, 93.0, 93.0, 0.08543829847115704, 0.06349467298491261, 0.04288602091228], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 131.58823529411765, 82, 250, 84.0, 249.2, 250.0, 250.0, 0.08544302206943, 0.023029564542151056, 0.05031459209752567], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 84.11764705882354, 82, 89, 84.0, 85.8, 89.0, 89.0, 0.08544259262982248, 0.02302944879475684, 0.050230899182766735], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/acd67cd0-948f-4a6c-8c42-1878b3da7969", 3, 0, 0.0, 292.0, 193, 442, 241.0, 442.0, 442.0, 442.0, 0.05768232421311696, 0.037760141273625716, 0.03699029254552097], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 197.6428571428571, 82, 282, 187.0, 272.5, 282.0, 282.0, 0.08102789674730872, 0.17532682457460355, 0.0523776171287186], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5d2da9af-2485-479f-a0e0-7070586ad6e7", 1, 0, 0.0, 557.0, 557, 557, 557.0, 557.0, 557.0, 557.0, 1.7953321364452424, 0.32435199730700176, 1.2377973518850987], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 94.4375, 82, 247, 84.0, 135.0000000000001, 247.0, 247.0, 0.09146829480231415, 0.06797594955523541, 0.04591279641444284], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 94.00000000000001, 82, 251, 83.0, 135.5000000000001, 251.0, 251.0, 0.09146986353839734, 0.03306180004116144, 0.05168627909170426], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 492.75, 402, 585, 492.0, 585.0, 585.0, 585.0, 0.05137360167477941, 15.105544656503255, 0.029299007205147633], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 668.75, 585, 752, 669.0, 752.0, 752.0, 752.0, 0.05114697082065314, 46.02213425120834, 0.0291198085824617], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 207.25, 84, 252, 246.5, 252.0, 252.0, 252.0, 0.05147276447349796, 0.09108266525974444, 0.02850103267233725], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 114.8125, 83, 252, 84.0, 247.8, 252.0, 252.0, 0.10731556813532493, 0.07975307358494363, 0.05386738478667678], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 114.9375, 81, 264, 84.0, 251.4, 264.0, 264.0, 0.10743518636647485, 0.028747305726966904, 0.06127162972463019], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 119.43750000000001, 81, 333, 83.5, 275.6000000000001, 333.0, 333.0, 0.10743374359594168, 0.02895675120359366, 0.0631592906687079], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f04b0d48-afe7-47ba-b314-bb6dd56915fc", 1, 0, 0.0, 369.0, 369, 369, 369.0, 369.0, 369.0, 369.0, 2.710027100271003, 0.8654090447154472, 1.617018123306233], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 134.3125, 81, 252, 84.0, 252.0, 252.0, 252.0, 0.10743374359594168, 0.02895675120359366, 0.06326420643393832], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f28fbbda-105b-404f-8a3c-4e171d596c61", 1, 0, 0.0, 497.0, 497, 497, 497.0, 497.0, 497.0, 497.0, 2.012072434607646, 0.3635091800804829, 1.3872296277665996], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=682807cc-c561-42e2-b98f-38bdd547c7f0", 1, 0, 0.0, 588.0, 588, 588, 588.0, 588.0, 588.0, 588.0, 1.7006802721088434, 0.30725180697278914, 1.1725393282312926], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 127.5, 83, 252, 87.5, 252.0, 252.0, 252.0, 0.051582951834418724, 0.038334596041008445, 0.028965036430459733], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 438.5555555555556, 83, 849, 573.5, 781.5000000000001, 849.0, 849.0, 0.09341089897611277, 46.70635156813547, 0.05045567004156785], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 151.75, 82, 756, 84.0, 458.5000000000003, 756.0, 756.0, 0.09147038646238281, 5.167189152541162, 0.05328328664532358], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 366.27777777777777, 81, 664, 485.0, 613.6000000000001, 664.0, 664.0, 0.09341138373396438, 15.270105665140948, 0.050547153936770874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 114.75, 82, 570, 84.0, 234.70000000000033, 570.0, 570.0, 0.09146881770836311, 1.704042189277568, 0.053371697832760696], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 457.85714285714283, 117, 671, 472.0, 629.5, 671.0, 671.0, 0.07942451267388295, 0.014997360198674745, 0.0543550428183221], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/fd2cb4c9-f5fd-4095-9688-b8423bacf49e", 3, 0, 0.0, 540.0, 177, 1022, 421.0, 1022.0, 1022.0, 1022.0, 0.034721016631366966, 0.02894548294040716, 0.02226575610800551], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 266.50000000000006, 166, 580, 170.0, 527.5, 580.0, 580.0, 0.10725585885128976, 0.16622563280956723, 0.2412209403657425], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 20, 0, 0.0, 405.65, 134, 1069, 376.0, 759.8000000000004, 1054.5499999999997, 1069.0, 0.09765005151040218, 0.05998230703129196, 0.04415231821222286], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 103.38888888888889, 82, 250, 85.5, 245.5, 250.0, 250.0, 0.09340847526232213, 0.06941782194787807, 0.04688667605940779], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 141.4444444444444, 82, 263, 87.0, 263.0, 263.0, 263.0, 0.0934104142232924, 0.10293795213235217, 0.048914785052257936], "isController": false}, {"data": ["login", 20, 0, 0.0, 1759.45, 1294, 2581, 1595.5, 2489.2000000000003, 2576.85, 2581.0, 0.09459037637510759, 22.763820688570647, 0.17408693683254667], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 110.4375, 84, 293, 87.0, 262.20000000000005, 293.0, 293.0, 0.09128512337754957, 0.07390172585936386, 0.03244900870061332], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8d41a3e8-bf06-4d43-b5f0-5547fb3cb7e7", 1, 0, 0.0, 435.0, 435, 435, 435.0, 435.0, 435.0, 435.0, 2.2988505747126435, 0.41531968390804597, 1.5849497126436782], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/37cbaacd-b281-4aeb-add5-e8ca08c25d1f", 3, 0, 0.0, 391.6666666666667, 212, 489, 474.0, 489.0, 489.0, 489.0, 0.034592899230884544, 0.028320684103409707, 0.022183597488555515], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 554.0555555555554, 167, 939, 660.5, 867.0000000000001, 939.0, 939.0, 0.09336680706268025, 62.11940058509865, 0.1967125968680623], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b90533af-d9d6-477e-b90f-a1b6c1c8ddc2", 3, 0, 0.0, 278.6666666666667, 186, 427, 223.0, 427.0, 427.0, 427.0, 0.09178522257916476, 0.04153042297690072, 0.05885966421906073], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 238.3529411764706, 166, 340, 172.0, 339.2, 340.0, 340.0, 0.0854018155421257, 0.13235613404819677, 0.19207068475929248], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, 33.333333333333336, 558.5, 82, 1004, 676.0, 1004.0, 1004.0, 1004.0, 0.06088836118975858, 48.567862932687916, 0.10497890789113161], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7d9477d5-c422-4588-ba53-83e173a85223", 1, 0, 0.0, 514.0, 514, 514, 514.0, 514.0, 514.0, 514.0, 1.9455252918287937, 0.3514865029182879, 1.3413484922178989], "isController": false}, {"data": ["register", 23, 6, 26.08695652173913, 758.6521739130434, 192, 1432, 716.0, 1341.2, 1420.3999999999999, 1432.0, 0.08998153422428093, 0.02834846229382492, 0.0405971375113455], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f28fbbda-105b-404f-8a3c-4e171d596c61", 3, 0, 0.0, 408.66666666666663, 182, 835, 209.0, 835.0, 835.0, 835.0, 0.03409052169861706, 0.028419865257212986, 0.02186143481324076], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 258.68749999999994, 168, 1004, 170.5, 592.4000000000004, 1004.0, 1004.0, 0.09142386962956191, 6.968754330134451, 0.20415244715986036], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 100.33333333333333, 83, 300, 86.0, 174.60000000000008, 300.0, 300.0, 0.13329304921179377, 0.10348434972985941, 0.04738151358700481], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=acd67cd0-948f-4a6c-8c42-1878b3da7969", 1, 0, 0.0, 588.0, 588, 588, 588.0, 588.0, 588.0, 588.0, 1.7006802721088434, 0.30725180697278914, 1.1725393282312926], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 13, 0, 0.0, 410.6923076923077, 166, 825, 337.0, 763.0, 825.0, 825.0, 0.09788124745885222, 27.139767009690246, 0.21435787313460933], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/75421635-a801-484f-8f78-ca3e4f89651f", 3, 0, 0.0, 371.0, 179, 652, 282.0, 652.0, 652.0, 652.0, 0.02680246582685607, 0.02672394297775395, 0.017187779192352363], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 85.2, 83, 95, 84.5, 94.10000000000001, 95.0, 95.0, 0.053647493052649646, 0.03986888887994764, 0.026928526786193282], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 100.6, 81, 249, 83.0, 233.40000000000006, 249.0, 249.0, 0.05364778085954475, 0.014354972612807871, 0.03059600002145911], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 115.5, 82, 246, 83.0, 246.0, 246.0, 246.0, 0.05364778085954475, 0.01445975343479917, 0.0315390274193808], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 116.1, 82, 248, 84.0, 247.7, 248.0, 248.0, 0.05364720524884256, 0.014459598289727097, 0.03159107887212116], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 117.0, 117, 117, 117.0, 117.0, 117.0, 117.0, 8.547008547008549, 2.520699786324786, 5.2834535256410255], "isController": false}, {"data": ["https://demoqa.com/books", 52, 0, 0.0, 788.75, 646, 1326, 676.0, 1096.5, 1171.9499999999991, 1326.0, 0.24741404740833783, 295.99321574029136, 0.48854609751919836], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bb5e8534-5c97-4678-9de1-1507cb4922b5", 1, 0, 0.0, 189.0, 189, 189, 189.0, 189.0, 189.0, 189.0, 5.291005291005291, 1.6896081349206349, 3.1570353835978837], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, 26.08695652173913, 758.6521739130434, 192, 1432, 716.0, 1341.2, 1420.3999999999999, 1432.0, 0.09004564922913094, 0.028368661569299916, 0.040626064398299314], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cb379256-d99e-439d-ac87-242fd704d0e4", 1, 0, 0.0, 671.0, 671, 671, 671.0, 671.0, 671.0, 671.0, 1.4903129657228018, 0.2692459947839046, 1.0275009314456036], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 124.25, 82, 244, 85.5, 244.0, 244.0, 244.0, 0.04270515824930204, 0.01151037468438219, 0.025147666430008916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 103.375, 81, 241, 83.5, 241.0, 241.0, 241.0, 0.04270584215920738, 0.011510559019473864, 0.025106364238127777], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 175.4, 81, 800, 84.0, 665.6000000000001, 800.0, 800.0, 0.13316288484073718, 16.00713239830794, 0.07675938687369056], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 158.73333333333335, 82, 652, 83.0, 635.8, 652.0, 652.0, 0.13316406700815853, 5.251727248919152, 0.07689011134735403], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 124.75, 81, 253, 84.5, 253.0, 253.0, 253.0, 0.042741892397285895, 0.011436795426617513, 0.02437623550782711], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 106.4, 82, 252, 85.0, 249.0, 252.0, 252.0, 0.13296457823635785, 0.09881449613073078, 0.0667419855600468], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 105.625, 83, 249, 84.5, 249.0, 249.0, 249.0, 0.04274143568482466, 0.03176389898061676, 0.02145419720898425], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 122.13333333333334, 82, 329, 84.0, 282.20000000000005, 329.0, 329.0, 0.1331617026943051, 0.06229817679435395, 0.07445264991788363], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 88.0, 84, 95, 87.0, 95.0, 95.0, 95.0, 0.03998580503921108, 0.03147320201328528, 0.014213704135032064], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 505.49999999999994, 83, 866, 458.0, 850.5, 866.0, 866.0, 0.08021359735065947, 0.014989692194644024, 0.05459291778392749], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 20, 0, 0.0, 935.2999999999998, 758, 1739, 834.5, 1162.3, 1710.2499999999995, 1739.0, 0.09592510168060778, 0.04964873426828332, 0.04412179969879518], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 252.625, 168, 493, 177.5, 493.0, 493.0, 493.0, 0.042685789900542115, 0.06615463727750032, 0.09600134193452], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1322688f-0afc-423c-9672-409c16786f47", 1, 0, 0.0, 377.0, 377, 377, 377.0, 377.0, 377.0, 377.0, 2.6525198938992043, 0.8470449270557029, 1.5827047413793103], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/682807cc-c561-42e2-b98f-38bdd547c7f0", 3, 0, 0.0, 315.3333333333333, 188, 505, 253.0, 505.0, 505.0, 505.0, 0.027384505846591998, 0.027464733891064436, 0.017561027512300206], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/09a4c6e5-432a-4ebd-83b7-31933a310cdf", 3, 0, 0.0, 274.6666666666667, 185, 407, 232.0, 407.0, 407.0, 407.0, 0.028257101951623842, 0.028339886429997737, 0.018120602488508778], "isController": false}, {"data": ["addBook", 61, 7, 11.475409836065573, 866.7213114754098, 431, 3185, 731.0, 1300.6, 1658.8999999999999, 3185.0, 0.30165315820966376, 95.80018290813425, 1.0969214533500808], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fd2cb4c9-f5fd-4095-9688-b8423bacf49e", 1, 0, 0.0, 405.0, 405, 405, 405.0, 405.0, 405.0, 405.0, 2.4691358024691357, 0.44608410493827155, 1.7023533950617282], "isController": false}, {"data": ["https://demoqa.com/books-0", 52, 0, 0.0, 147.90384615384616, 82, 354, 86.0, 345.0, 347.4, 354.0, 0.2481010725600214, 0.18437980099431275, 0.11993167081758845], "isController": false}, {"data": ["https://demoqa.com/books-3", 52, 0, 0.0, 468.90384615384613, 404, 656, 417.5, 592.6, 649.05, 656.0, 0.24787164062425518, 72.88249245659863, 0.12466200675926897], "isController": false}, {"data": ["https://demoqa.com/books-1", 52, 0, 0.0, 130.86538461538464, 81, 335, 86.5, 253.7, 295.9499999999997, 335.0, 0.24825268303861284, 0.4392908805331704, 0.12073226186838788], "isController": false}, {"data": ["https://demoqa.com/books-2", 52, 0, 0.0, 638.5961538461539, 562, 988, 582.5, 755.2, 846.9499999999997, 988.0, 0.24785864430854587, 223.02364383785277, 0.12441342106893807], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 13, 0, 0.0, 87.46153846153845, 85, 92, 87.0, 91.2, 92.0, 92.0, 0.10001538698261271, 0.07471852640790891, 0.03555234459147561], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 7, 4.022988505747127, 160.84482758620678, 83, 2513, 87.0, 245.5, 334.0, 1613.0, 0.7885791978246091, 1.6089890663947428, 0.3834507067187854], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 103.3, 84, 254, 86.5, 237.60000000000005, 254.0, 254.0, 0.05460035271827856, 0.04228328096249502, 0.01940871913032558], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 86.82352941176472, 84, 97, 86.0, 92.19999999999999, 97.0, 97.0, 0.08570103446189832, 0.0695483980838257, 0.03046403959387792], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b90533af-d9d6-477e-b90f-a1b6c1c8ddc2", 1, 0, 0.0, 186.0, 186, 186, 186.0, 186.0, 186.0, 186.0, 5.376344086021506, 0.9713121639784946, 3.7067372311827955], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=37cbaacd-b281-4aeb-add5-e8ca08c25d1f", 1, 0, 0.0, 581.0, 581, 581, 581.0, 581.0, 581.0, 581.0, 1.721170395869191, 0.3109536359724613, 1.186666308089501], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8d41a3e8-bf06-4d43-b5f0-5547fb3cb7e7", 3, 0, 0.0, 420.66666666666663, 175, 866, 221.0, 866.0, 866.0, 866.0, 0.020755643805478105, 0.02453246831305046, 0.01331009710182027], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 219.4, 167, 344, 170.5, 343.2, 344.0, 344.0, 0.053623040748148665, 0.0831052399094843, 0.12059947543260388], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5d2da9af-2485-479f-a0e0-7070586ad6e7", 3, 0, 0.0, 338.0, 206, 514, 294.0, 514.0, 514.0, 514.0, 0.014805383237345099, 0.020410416018931152, 0.009494337557802685], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 305.06666666666666, 165, 1048, 170.0, 861.4000000000001, 1048.0, 1048.0, 0.13286446938359742, 21.372071653254736, 0.294282689641886], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a79de7f1-ddd9-4585-9a4e-571d4ddfadee", 3, 0, 0.0, 332.66666666666663, 177, 638, 183.0, 638.0, 638.0, 638.0, 0.03251503820516989, 0.02710644949330732, 0.020851114994851785], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7d9477d5-c422-4588-ba53-83e173a85223", 3, 0, 0.0, 345.3333333333333, 263, 398, 375.0, 398.0, 398.0, 398.0, 0.02145339607259829, 0.025357187870964974, 0.013757548913743046], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 97.4375, 85, 247, 86.0, 142.0000000000001, 247.0, 247.0, 0.11392197768553262, 0.09445288970216523, 0.04049570300540417], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=75421635-a801-484f-8f78-ca3e4f89651f", 1, 0, 0.0, 406.0, 406, 406, 406.0, 406.0, 406.0, 406.0, 2.4630541871921183, 0.4449853756157635, 1.6981604064039408], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 105.5, 84, 255, 87.5, 247.8, 255.0, 255.0, 0.09175247221939035, 0.07123360880313998, 0.032615136609236414], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 13, 0, 0.0, 109.92307692307689, 82, 255, 84.0, 251.4, 255.0, 255.0, 0.09794393086665311, 0.07278840956008106, 0.04916326217330048], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 13, 0, 0.0, 133.6153846153846, 81, 251, 83.0, 251.0, 251.0, 251.0, 0.09794835861154434, 0.060158186599157636, 0.053962835190584896], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 13, 0, 0.0, 285.00000000000006, 82, 741, 248.0, 675.0, 741.0, 741.0, 0.09794835861154434, 20.358947476605408, 0.05564043628459272], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 13, 0, 0.0, 272.8461538461538, 81, 584, 251.0, 579.2, 584.0, 584.0, 0.09794762062626201, 6.6664274876812035, 0.055735669038757124], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 35.294117647058826, 0.47355958958168903], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 5.882352941176471, 0.07892659826361484], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 5.882352941176471, 0.07892659826361484], "isController": false}, {"data": ["401/Unauthorized", 9, 52.94117647058823, 0.7103393843725335], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1267, 17, "401/Unauthorized", 9, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 174, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
