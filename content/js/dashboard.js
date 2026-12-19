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

    var data = {"OkPercent": 97.63539282990084, "KoPercent": 2.364607170099161};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7787581699346405, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.1320754716981132, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=efb86c05-d1cc-4349-bb71-fb157b1992a3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/228a2549-2088-4d1d-ac69-8ff270500c8f"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/7f078bb2-5d8e-4f46-8a63-328e6b83d8ca"], "isController": false}, {"data": [0.6333333333333333, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6333333333333333, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c341c9db-23f3-4936-9737-9fe04c9e4489"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bacf69a4-5a58-4132-9e74-13337822c20b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5262b3fd-5bc3-4d15-bf8b-aa1cf961aa1a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=153554c2-bfe6-4c6a-a308-5e0bab53208a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=98467f0d-0a61-4656-998a-a520c052aab9"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8260869565217391, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4aafc1a2-971b-4ef1-9669-5dc60b446a46"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.043478260869565216, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0f030928-4222-42ef-a861-9e4e50ef7ce7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ba409064-5bfa-46d0-99cf-92e9ca7a1e5d"], "isController": false}, {"data": [0.6875, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=228a2549-2088-4d1d-ac69-8ff270500c8f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c4d443d0-ea44-470d-b1c4-0db03711f21b"], "isController": false}, {"data": [0.3125, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8823529411764706, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/efb86c05-d1cc-4349-bb71-fb157b1992a3"], "isController": false}, {"data": [0.42452830188679247, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4832554c-aad9-4822-b090-4f45a2758757"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bacf69a4-5a58-4132-9e74-13337822c20b"], "isController": false}, {"data": [0.3125, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c341c9db-23f3-4936-9737-9fe04c9e4489"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7f078bb2-5d8e-4f46-8a63-328e6b83d8ca"], "isController": false}, {"data": [0.43478260869565216, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8461538461538461, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/98467f0d-0a61-4656-998a-a520c052aab9"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5262b3fd-5bc3-4d15-bf8b-aa1cf961aa1a"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/153554c2-bfe6-4c6a-a308-5e0bab53208a"], "isController": false}, {"data": [0.27049180327868855, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.49056603773584906, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8971428571428571, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/32b9e0ee-ceb0-4e0b-95de-59ac5dfc2734"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/0f030928-4222-42ef-a861-9e4e50ef7ce7"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4832554c-aad9-4822-b090-4f45a2758757"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ba409064-5bfa-46d0-99cf-92e9ca7a1e5d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4aafc1a2-971b-4ef1-9669-5dc60b446a46"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c4d443d0-ea44-470d-b1c4-0db03711f21b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1311, 31, 2.364607170099161, 356.5743707093826, 110, 2017, 124.0, 897.0, 1111.9999999999993, 1549.0399999999872, 5.097973642970746, 710.3848192681336, 3.7319458918731843], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 53, 0, 0.0, 1721.8113207547171, 1347, 2454, 1785.0, 2050.4, 2104.5, 2454.0, 0.23927333140710777, 287.9258282299643, 1.1765051012058474], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=efb86c05-d1cc-4349-bb71-fb157b1992a3", 1, 0, 0.0, 572.0, 572, 572, 572.0, 572.0, 572.0, 572.0, 1.7482517482517483, 0.3158462631118881, 1.2053376311188813], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/228a2549-2088-4d1d-ac69-8ff270500c8f", 3, 0, 0.0, 335.6666666666667, 210, 572, 225.0, 572.0, 572.0, 572.0, 0.026480713213875896, 0.02655829342836967, 0.016981446950304527], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7f078bb2-5d8e-4f46-8a63-328e6b83d8ca", 3, 0, 0.0, 766.6666666666666, 313, 1407, 580.0, 1407.0, 1407.0, 1407.0, 0.08788375908132177, 0.03976511234473869, 0.05635774915045699], "isController": false}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 564.0666666666667, 116, 1286, 492.0, 1160.6000000000001, 1286.0, 1286.0, 0.07493855038868127, 0.014680344929657682, 0.05045667240362903], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 564.0666666666667, 116, 1286, 492.0, 1160.6000000000001, 1286.0, 1286.0, 0.0741847100366967, 0.014532668782579451, 0.049949106197885236], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c341c9db-23f3-4936-9737-9fe04c9e4489", 3, 0, 0.0, 585.6666666666666, 206, 1068, 483.0, 1068.0, 1068.0, 1068.0, 0.058524024111897936, 0.0264805968475059, 0.037530054524882464], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 13, 0, 0.0, 164.6153846153846, 112, 339, 113.0, 337.8, 339.0, 339.0, 0.129976604211242, 0.03477889604871123, 0.07412728208922394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 13, 0, 0.0, 113.46153846153847, 112, 115, 113.0, 114.6, 115.0, 115.0, 0.12997400519896019, 0.09659200972305539, 0.06524085807838433], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 13, 0, 0.0, 181.53846153846155, 111, 339, 113.0, 338.6, 339.0, 339.0, 0.129976604211242, 0.03503275660381131, 0.07653895736267471], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 13, 0, 0.0, 129.76923076923077, 112, 335, 113.0, 246.19999999999993, 335.0, 335.0, 0.1299753046921085, 0.035032406342794864, 0.07641126311000909], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 222.8, 112, 313, 216.0, 298.0, 313.0, 313.0, 0.07512132093330728, 0.14149315989072353, 0.04855497879074706], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 146.17647058823528, 112, 421, 114.0, 372.19999999999993, 421.0, 421.0, 0.09811277197437525, 0.07291388620361286, 0.049248012494950075], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 178.8235294117647, 111, 339, 113.0, 339.0, 339.0, 339.0, 0.09798779187393006, 0.05219110789608682, 0.05443140782518977], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 9, 0, 0.0, 730.0, 555, 901, 666.0, 901.0, 901.0, 901.0, 0.05786106914397763, 17.013075496640845, 0.03299889099617474], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 9, 0, 0.0, 1038.6666666666667, 783, 1325, 1005.0, 1325.0, 1325.0, 1325.0, 0.057691568056819784, 51.910974348485915, 0.03284588298547454], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 9, 0, 0.0, 194.88888888888889, 111, 348, 114.0, 348.0, 348.0, 348.0, 0.057982592337278295, 0.10260200909682449, 0.032105595561754685], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bacf69a4-5a58-4132-9e74-13337822c20b", 3, 0, 0.0, 468.0, 227, 931, 246.0, 931.0, 931.0, 931.0, 0.023873945567404107, 0.02863785462756645, 0.015309789312430369], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5262b3fd-5bc3-4d15-bf8b-aa1cf961aa1a", 3, 0, 0.0, 308.3333333333333, 213, 479, 233.0, 479.0, 479.0, 479.0, 0.025787152840454883, 0.025862701139792155, 0.01653668329938025], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 13, 0, 0.0, 132.3076923076923, 111, 344, 114.0, 254.79999999999993, 344.0, 344.0, 0.07575757575757576, 0.05630030776515152, 0.03802675189393939], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 13, 0, 0.0, 165.3846153846154, 111, 352, 113.0, 346.4, 352.0, 352.0, 0.0757589002138732, 0.02027142447129029, 0.04320624777822456], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 13, 0, 0.0, 181.38461538461542, 112, 341, 113.0, 338.6, 341.0, 341.0, 0.07566189608711595, 0.020393245429730467, 0.044480919379339644], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 13, 0, 0.0, 189.3846153846154, 111, 422, 113.0, 393.59999999999997, 422.0, 422.0, 0.0757589002138732, 0.02041939107327051, 0.044611930497036656], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 9, 0, 0.0, 112.77777777777777, 111, 116, 112.0, 116.0, 116.0, 116.0, 0.05806526535826269, 0.04315201849378702, 0.03260500740332133], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 16, 0, 0.0, 650.8125, 112, 1326, 797.0, 1188.1000000000001, 1326.0, 1326.0, 0.08283974651037568, 46.5954664168962, 0.044251309903491694], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 264.17647058823525, 111, 886, 114.0, 805.9999999999999, 886.0, 886.0, 0.09798609750193091, 15.580819572650928, 0.05611910570394365], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 16, 0, 0.0, 607.75, 112, 1121, 722.5, 1116.8, 1121.0, 1121.0, 0.08274164438675513, 15.213857253856537, 0.044279708128849425], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 304.1176470588235, 112, 1009, 113.0, 916.9999999999999, 1009.0, 1009.0, 0.09811447073014481, 5.1127626546024345, 0.05628844319749289], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 480.57142857142856, 115, 936, 492.5, 925.0, 936.0, 936.0, 0.07485630263333778, 0.014134766408234193, 0.051228737802432825], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=153554c2-bfe6-4c6a-a308-5e0bab53208a", 1, 0, 0.0, 573.0, 573, 573, 573.0, 573.0, 573.0, 573.0, 1.7452006980802792, 0.3152950479930192, 1.2032340750436301], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=98467f0d-0a61-4656-998a-a520c052aab9", 1, 0, 0.0, 914.0, 914, 914, 914.0, 914.0, 914.0, 914.0, 1.0940919037199124, 0.19766308807439825, 0.7543250820568927], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 13, 0, 0.0, 374.2307692307693, 226, 697, 449.0, 633.4, 697.0, 697.0, 0.07561084841188137, 0.11718204729458569, 0.17005057020758085], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 0, 0.0, 440.4347826086957, 134, 957, 464.0, 754.4000000000001, 922.7999999999995, 957.0, 0.09494794375779192, 0.0583225162340343, 0.0429305644139235], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 16, 0, 0.0, 113.625, 112, 119, 113.0, 116.2, 119.0, 119.0, 0.08283888871630787, 0.06156288507139677, 0.04158123906267798], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4aafc1a2-971b-4ef1-9669-5dc60b446a46", 3, 0, 0.0, 317.6666666666667, 216, 489, 248.0, 489.0, 489.0, 489.0, 0.06894491301450141, 0.031195777698618806, 0.04421272091099212], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 16, 0, 0.0, 212.62499999999997, 111, 342, 119.5, 342.0, 342.0, 342.0, 0.08274121650273564, 0.0998106325048869, 0.0428452441900152], "isController": false}, {"data": ["login", 23, 0, 0.0, 2298.2173913043475, 1332, 3438, 2218.0, 3336.6000000000004, 3433.7999999999997, 3438.0, 0.09304432955492448, 43.68080065024839, 0.20075720512026993], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 132.76470588235293, 113, 398, 116.0, 183.5999999999998, 398.0, 398.0, 0.0937718915996933, 0.07591493958607984, 0.033332977092078483], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0f030928-4222-42ef-a861-9e4e50ef7ce7", 1, 0, 0.0, 634.0, 634, 634, 634.0, 634.0, 634.0, 634.0, 1.5772870662460567, 0.28495908911671924, 1.0874654968454258], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ba409064-5bfa-46d0-99cf-92e9ca7a1e5d", 3, 0, 0.0, 308.6666666666667, 210, 447, 269.0, 447.0, 447.0, 447.0, 0.018661126385588634, 0.02571372004889215, 0.01196693326159167], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 16, 0, 0.0, 806.0, 227, 1440, 1004.5, 1302.1000000000001, 1440.0, 1440.0, 0.08269246671628215, 61.878645655673736, 0.17275376896758454], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=228a2549-2088-4d1d-ac69-8ff270500c8f", 1, 0, 0.0, 464.0, 464, 464, 464.0, 464.0, 464.0, 464.0, 2.155172413793103, 0.3893622036637931, 1.4858903556034482], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 13, 0, 0.0, 329.99999999999994, 225, 453, 229.0, 452.6, 453.0, 453.0, 0.12982732965156343, 0.20120700405960074, 0.29198470721440484], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 3, 25.0, 901.8333333333335, 112, 1439, 1113.5, 1410.8000000000002, 1439.0, 1439.0, 0.07686592021317482, 68.97391452910016, 0.14261605753093853], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c4d443d0-ea44-470d-b1c4-0db03711f21b", 1, 0, 0.0, 586.0, 586, 586, 586.0, 586.0, 586.0, 586.0, 1.7064846416382253, 0.30830044795221845, 1.1765411689419796], "isController": false}, {"data": ["register", 24, 10, 41.666666666666664, 688.7083333333333, 151, 1392, 684.5, 1183.0, 1384.75, 1392.0, 0.09784775704401925, 0.03029076072554112, 0.044146156010094625], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 116.0, 114, 123, 116.0, 120.2, 123.0, 123.0, 0.07282691318576781, 0.05654042576434121, 0.025887691796503395], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 478.4117647058824, 226, 1316, 451.0, 1162.3999999999999, 1316.0, 1316.0, 0.09792119072167917, 20.798116655098525, 0.21580574919791023], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 327.27777777777777, 226, 670, 228.5, 477.4000000000003, 670.0, 670.0, 0.09033650347544604, 0.14000393653860632, 0.20316891357807834], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 170.25, 113, 339, 114.0, 339.0, 339.0, 339.0, 0.05536600388946178, 0.04114602437488321, 0.027791138671077492], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 196.875, 112, 338, 114.5, 338.0, 338.0, 338.0, 0.055452736939147554, 0.014837939376295342, 0.03162538903560759], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 140.875, 111, 335, 113.5, 335.0, 335.0, 335.0, 0.05545312131756616, 0.014946349105125255, 0.0326003701495848], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 141.49999999999997, 111, 340, 113.0, 340.0, 340.0, 340.0, 0.05545312131756616, 0.014946349105125255, 0.03265452358837148], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 115.0, 115, 115, 115.0, 115.0, 115.0, 115.0, 8.695652173913043, 2.5645380434782608, 5.375339673913043], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/efb86c05-d1cc-4349-bb71-fb157b1992a3", 3, 0, 0.0, 606.3333333333334, 250, 1058, 511.0, 1058.0, 1058.0, 1058.0, 0.02705896147705851, 0.02713823577826083, 0.0173522637076189], "isController": false}, {"data": ["https://demoqa.com/books", 53, 0, 0.0, 1105.5849056603774, 887, 1998, 923.0, 1578.0, 1642.2999999999997, 1998.0, 0.23211102790149735, 277.6854842197347, 0.45832861173518324], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4832554c-aad9-4822-b090-4f45a2758757", 1, 0, 0.0, 211.0, 211, 211, 211.0, 211.0, 211.0, 211.0, 4.739336492890995, 0.8562277843601896, 3.267550355450237], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bacf69a4-5a58-4132-9e74-13337822c20b", 1, 0, 0.0, 936.0, 936, 936, 936.0, 936.0, 936.0, 936.0, 1.0683760683760686, 0.19301716079059827, 0.736595219017094], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 10, 41.666666666666664, 688.7083333333333, 151, 1392, 684.5, 1183.0, 1384.75, 1392.0, 0.09780349647499899, 0.030277058967358085, 0.04412618688618118], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 13, 0, 0.0, 200.00000000000003, 111, 339, 117.0, 339.0, 339.0, 339.0, 0.07566277682390943, 0.02039348281581934, 0.044555326586735736], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 13, 0, 0.0, 164.3076923076923, 111, 336, 114.0, 335.6, 336.0, 336.0, 0.07576287386064293, 0.020420462095251418, 0.04454028326572954], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 232.25, 112, 889, 114.5, 504.7000000000004, 889.0, 889.0, 0.07323224232548986, 4.1369110025150695, 0.04265921147183076], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 231.43749999999997, 111, 670, 113.5, 440.4000000000002, 670.0, 670.0, 0.07323257751210625, 1.3643053975842403, 0.042730922913558095], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 127.12499999999997, 111, 339, 113.0, 182.20000000000016, 339.0, 339.0, 0.07323157196146188, 0.054423072522141104, 0.03675881639471817], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 13, 0, 0.0, 199.3846153846154, 111, 344, 113.0, 342.0, 344.0, 344.0, 0.07576287386064293, 0.02027248773224235, 0.043208513998647925], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 155.1875, 110, 342, 113.0, 339.2, 342.0, 342.0, 0.07323190714194174, 0.026469687139561705, 0.041380676044927775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 13, 0, 0.0, 187.15384615384616, 113, 339, 114.0, 339.0, 339.0, 339.0, 0.07576243232375035, 0.05630391699059963, 0.038029189662507505], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 13, 0, 0.0, 150.9230769230769, 114, 346, 116.0, 345.2, 346.0, 346.0, 0.07372707371573109, 0.05803127091296803, 0.026207670734888788], "isController": false}, {"data": ["deleteAccount", 14, 1, 7.142857142857143, 524.7857142857144, 113, 931, 486.0, 863.5, 931.0, 931.0, 0.07456922954006764, 0.01393491670883379, 0.050751393179578684], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c341c9db-23f3-4936-9737-9fe04c9e4489", 1, 0, 0.0, 320.0, 320, 320, 320.0, 320.0, 320.0, 320.0, 3.125, 0.5645751953125, 2.154541015625], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7f078bb2-5d8e-4f46-8a63-328e6b83d8ca", 1, 0, 0.0, 250.0, 250, 250, 250.0, 250.0, 250.0, 250.0, 4.0, 0.72265625, 2.7578125], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 0, 0.0, 1120.3478260869565, 787, 2017, 1013.0, 1788.0000000000005, 1998.3999999999996, 2017.0, 0.09372223988003553, 0.04850858118790902, 0.04310856931982103], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 13, 0, 0.0, 422.7692307692308, 227, 684, 450.0, 680.4, 684.0, 684.0, 0.07561260752985244, 0.1171847735838631, 0.17005452650512712], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/98467f0d-0a61-4656-998a-a520c052aab9", 3, 0, 0.0, 369.0, 236, 583, 288.0, 583.0, 583.0, 583.0, 0.027112761977062604, 0.02719219389691728, 0.017386764679301215], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5262b3fd-5bc3-4d15-bf8b-aa1cf961aa1a", 1, 0, 0.0, 521.0, 521, 521, 521.0, 521.0, 521.0, 521.0, 1.9193857965451055, 0.3467640355086372, 1.3233265355086372], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/153554c2-bfe6-4c6a-a308-5e0bab53208a", 3, 0, 0.0, 413.6666666666667, 260, 539, 442.0, 539.0, 539.0, 539.0, 0.020863614551675694, 0.024660086079796372, 0.013379336154557657], "isController": false}, {"data": ["addBook", 61, 15, 24.59016393442623, 1050.0000000000002, 563, 2401, 894.0, 1826.8000000000002, 2202.8999999999996, 2401.0, 0.27061678445151305, 75.36292733052069, 0.9848546446823802], "isController": true}, {"data": ["https://demoqa.com/books-0", 53, 0, 0.0, 188.56603773584902, 112, 467, 115.0, 454.0, 459.0, 467.0, 0.23302849103060147, 0.17317840007254662, 0.11264560845717551], "isController": false}, {"data": ["https://demoqa.com/books-3", 53, 0, 0.0, 693.3584905660374, 554, 1159, 667.0, 960.8000000000002, 1011.6999999999999, 1159.0, 0.23283398497561833, 68.46092239873919, 0.11709912330316742], "isController": false}, {"data": ["https://demoqa.com/books-1", 53, 0, 0.0, 157.8490566037736, 112, 342, 115.0, 338.2, 341.3, 342.0, 0.23340408853501504, 0.41301582854047575, 0.11351097274456784], "isController": false}, {"data": ["https://demoqa.com/books-2", 53, 0, 0.0, 906.5283018867924, 772, 1856, 804.0, 1122.6, 1179.6, 1856.0, 0.23261019359312526, 209.30306108020005, 0.11675941358092422], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 127.77777777777776, 113, 344, 114.0, 150.5000000000003, 344.0, 344.0, 0.09287158954885046, 0.06938160742663144, 0.033012947847442936], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 15, 8.571428571428571, 177.11999999999986, 112, 1719, 116.0, 260.20000000000005, 344.3999999999999, 1161.9200000000067, 0.7458011395841413, 1.5524275227788977, 0.3605981804583055], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 116.125, 114, 118, 116.0, 118.0, 118.0, 118.0, 0.05666846116793698, 0.04388485322868558, 0.0201438670557901], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/32b9e0ee-ceb0-4e0b-95de-59ac5dfc2734", 1, 0, 0.0, 250.0, 250, 250, 250.0, 250.0, 250.0, 250.0, 4.0, 1.27734375, 2.38671875], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 13, 0, 0.0, 115.46153846153847, 113, 118, 115.0, 117.6, 118.0, 118.0, 0.13506493506493508, 0.10960836038961039, 0.04801136363636364], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0f030928-4222-42ef-a861-9e4e50ef7ce7", 3, 0, 0.0, 431.66666666666663, 212, 796, 287.0, 796.0, 796.0, 796.0, 0.042366897330885465, 0.027237832756672787, 0.027168876218048296], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 368.25, 227, 680, 229.5, 680.0, 680.0, 680.0, 0.05532273902880932, 0.08573944027218788, 0.12442213670248814], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 402.31250000000006, 223, 1003, 450.5, 777.6000000000003, 1003.0, 1003.0, 0.07319338148847891, 5.5791413801641365, 0.16344317963485652], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4832554c-aad9-4822-b090-4f45a2758757", 3, 0, 0.0, 304.3333333333333, 213, 439, 261.0, 439.0, 439.0, 439.0, 0.07967069446288673, 0.036048914486787945, 0.05109090758199442], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 13, 0, 0.0, 161.15384615384616, 114, 382, 116.0, 367.2, 382.0, 382.0, 0.07961880963755068, 0.06601207947488333, 0.028301998738348096], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 16, 0, 0.0, 116.25, 114, 121, 115.0, 120.3, 121.0, 121.0, 0.08410428931875526, 0.0652958105550883, 0.029896446593776282], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ba409064-5bfa-46d0-99cf-92e9ca7a1e5d", 1, 0, 0.0, 430.0, 430, 430, 430.0, 430.0, 430.0, 430.0, 2.3255813953488373, 0.42014898255813954, 1.6033793604651163], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4aafc1a2-971b-4ef1-9669-5dc60b446a46", 1, 0, 0.0, 202.0, 202, 202, 202.0, 202.0, 202.0, 202.0, 4.9504950495049505, 0.8943765470297029, 3.4131342821782176], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c4d443d0-ea44-470d-b1c4-0db03711f21b", 3, 0, 0.0, 310.3333333333333, 220, 482, 229.0, 482.0, 482.0, 482.0, 0.022681737421086454, 0.02680904576040525, 0.014545254791517031], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 125.77777777777779, 112, 334, 114.0, 136.0000000000003, 334.0, 334.0, 0.09038821739370598, 0.0671732748404397, 0.04537064818395007], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 149.72222222222223, 111, 338, 113.0, 335.3, 338.0, 338.0, 0.09038912518391676, 0.024186152637102727, 0.05155004795645252], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 200.33333333333331, 111, 341, 114.0, 340.1, 341.0, 341.0, 0.09038912518391676, 0.024362693897227564, 0.05313891929757606], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 150.16666666666663, 112, 341, 113.0, 336.5, 341.0, 341.0, 0.0903886712865321, 0.024362571557698103, 0.05322692264236216], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 10, 32.25806451612903, 0.7627765064836003], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 6.451612903225806, 0.15255530129672007], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.225806451612903, 0.07627765064836003], "isController": false}, {"data": ["401/Unauthorized", 18, 58.064516129032256, 1.3729977116704806], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1311, 31, "401/Unauthorized", 18, "406/Not Acceptable", 10, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 12, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 10, "406/Not Acceptable", 10, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 15, "401/Unauthorized", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
