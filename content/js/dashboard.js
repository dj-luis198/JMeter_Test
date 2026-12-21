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

    var data = {"OkPercent": 98.63013698630137, "KoPercent": 1.36986301369863};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8211009174311926, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.42105263157894735, 500, 1500, "see books"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c147ec1a-4900-42a6-a82f-4f3436af77eb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7dbcfac9-0074-4ee7-a1ea-cc4110588caf"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7307692307692307, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/25bbb1d2-db92-496d-9c2f-f588ae521132"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a7c97874-082c-48d8-8c72-fe8605ddb787"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6a0bb999-022e-4d27-8669-ada89bba9a89"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.8, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=29eff31a-864b-43a6-8259-19fe5f3d670f"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/46a87f0c-3077-4480-a6b9-fa1592308679"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6a577678-e3ab-4e78-955d-62a6c3f140d4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c721d4b4-fb48-4378-bd75-78026a3170ee"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c721d4b4-fb48-4378-bd75-78026a3170ee"], "isController": false}, {"data": [0.8928571428571429, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8095238095238095, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.07142857142857142, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/4b097309-126d-416e-8fe5-8f58927a7f40"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a7c97874-082c-48d8-8c72-fe8605ddb787"], "isController": false}, {"data": [0.6, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ffc33031-4b47-4bc5-992f-07eb03661fb2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/eeaa918d-325c-4064-8302-1b3486e5bb43"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/aa60fd51-5414-42b4-94f7-ce3102c4844a"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c147ec1a-4900-42a6-a82f-4f3436af77eb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6a577678-e3ab-4e78-955d-62a6c3f140d4"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f6323fec-a673-4693-bb16-618f4491be02"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9f3f8f0d-73de-4771-a871-e9cc9f38dc46"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=25bbb1d2-db92-496d-9c2f-f588ae521132"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4b097309-126d-416e-8fe5-8f58927a7f40"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7dbcfac9-0074-4ee7-a1ea-cc4110588caf"], "isController": false}, {"data": [0.3813559322033898, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7543859649122807, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/29eff31a-864b-43a6-8259-19fe5f3d670f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=46a87f0c-3077-4480-a6b9-fa1592308679"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b1ac883e-fd06-4f00-90fa-d8392b14009b"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=eeaa918d-325c-4064-8302-1b3486e5bb43"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9f3f8f0d-73de-4771-a871-e9cc9f38dc46"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ffc33031-4b47-4bc5-992f-07eb03661fb2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1314, 18, 1.36986301369863, 292.49086757990864, 81, 3427, 94.0, 747.0, 913.25, 1467.8999999999987, 5.140905409687907, 724.1517683355047, 3.759763905679644], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1296.0175438596493, 1009, 1831, 1260.0, 1575.2, 1690.1999999999998, 1831.0, 0.2566908496467123, 308.88649402236814, 1.2621469023156218], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/c147ec1a-4900-42a6-a82f-4f3436af77eb", 3, 0, 0.0, 324.66666666666663, 181, 593, 200.0, 593.0, 593.0, 593.0, 0.019933422369286583, 0.023560630411093613, 0.012782826193845888], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7dbcfac9-0074-4ee7-a1ea-cc4110588caf", 3, 0, 0.0, 306.3333333333333, 202, 399, 318.0, 399.0, 399.0, 399.0, 0.0181959338153234, 0.02508456370699694, 0.011668616411519239], "isController": false}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 595.9230769230769, 92, 2046, 444.0, 1577.9999999999995, 2046.0, 2046.0, 0.07403905845098899, 0.014026930995597525, 0.05005089295375976], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 595.9230769230769, 92, 2046, 444.0, 1577.9999999999995, 2046.0, 2046.0, 0.07254828646528007, 0.013744499584242512, 0.04904312123655764], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/25bbb1d2-db92-496d-9c2f-f588ae521132", 3, 0, 0.0, 270.3333333333333, 185, 420, 206.0, 420.0, 420.0, 420.0, 0.11343870528624367, 0.0513280600090751, 0.0727455238977539], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 94.72222222222223, 82, 250, 85.0, 107.80000000000022, 250.0, 250.0, 0.10308746971805578, 0.02758395185815164, 0.05879207257357868], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 87.77777777777779, 83, 103, 86.0, 96.70000000000002, 103.0, 103.0, 0.10308865051229332, 0.07661178031235862, 0.051745670276678486], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 133.11111111111111, 82, 261, 87.0, 257.4, 261.0, 261.0, 0.10309160261623578, 0.0277864085176573, 0.06070726208749041], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 113.61111111111111, 83, 263, 85.0, 254.9, 263.0, 263.0, 0.10309042175436989, 0.027786090238482507, 0.060605892476690106], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a7c97874-082c-48d8-8c72-fe8605ddb787", 3, 0, 0.0, 267.6666666666667, 188, 423, 192.0, 423.0, 423.0, 423.0, 0.03256197629488126, 0.02682759179763817, 0.020881215267225285], "isController": false}, {"data": ["goToProfile", 13, 1, 7.6923076923076925, 297.84615384615387, 84, 1423, 192.0, 980.9999999999997, 1423.0, 1423.0, 0.07378775236830305, 0.15759715860393572, 0.047697086022329305], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/6a0bb999-022e-4d27-8669-ada89bba9a89", 1, 0, 0.0, 215.0, 215, 215, 215.0, 215.0, 215.0, 215.0, 4.651162790697675, 1.4852834302325582, 2.7752543604651163], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 19, 0, 0.0, 86.26315789473685, 83, 88, 87.0, 88.0, 88.0, 88.0, 0.09837882059327607, 0.0731116039760577, 0.04938155643060928], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 19, 0, 0.0, 102.84210526315789, 81, 261, 85.0, 253.0, 261.0, 261.0, 0.0983793299849842, 0.04187796108838606, 0.05523724304872366], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 568.6, 495, 774, 500.0, 774.0, 774.0, 774.0, 0.0561810377761298, 16.51909049220207, 0.032040748106699025], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=29eff31a-864b-43a6-8259-19fe5f3d670f", 1, 0, 0.0, 823.0, 823, 823, 823.0, 823.0, 823.0, 823.0, 1.215066828675577, 0.21951890947752128, 0.8377316221142164], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 765.8, 585, 871, 775.0, 871.0, 871.0, 871.0, 0.05601174006071673, 50.39946216476974, 0.03188949653847446], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 185.0, 81, 257, 249.0, 257.0, 257.0, 257.0, 0.05633168093735917, 0.09968066978368634, 0.031191467862776025], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/46a87f0c-3077-4480-a6b9-fa1592308679", 3, 0, 0.0, 517.3333333333333, 185, 1180, 187.0, 1180.0, 1180.0, 1180.0, 0.02785955071831208, 0.023225361129426185, 0.01786566240725091], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 14, 0, 0.0, 110.57142857142856, 84, 253, 88.0, 249.5, 253.0, 253.0, 0.10184632843985975, 0.07568853119407545, 0.05112208283016398], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6a577678-e3ab-4e78-955d-62a6c3f140d4", 1, 0, 0.0, 440.0, 440, 440, 440.0, 440.0, 440.0, 440.0, 2.2727272727272725, 0.41060014204545453, 1.5669389204545454], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 14, 0, 0.0, 121.85714285714285, 82, 266, 85.5, 258.5, 266.0, 266.0, 0.10184558753991983, 0.04910412256388992, 0.056861891927282256], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 14, 0, 0.0, 196.07142857142856, 81, 914, 85.0, 779.0, 914.0, 914.0, 0.10184484665075946, 13.114982036205843, 0.05862330319210848], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 14, 0, 0.0, 227.3571428571429, 82, 787, 90.0, 728.0, 787.0, 787.0, 0.10184706935057944, 4.301589405358611, 0.0587240426375481], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 118.0, 83, 250, 86.0, 250.0, 250.0, 250.0, 0.0564410529642841, 0.04194496221271504, 0.03169297407662437], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 617.6666666666666, 84, 1521, 752.0, 1174.8000000000002, 1521.0, 1521.0, 0.08964214854301628, 53.781495675513355, 0.047564030639686374], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 19, 0, 0.0, 155.0, 82, 742, 86.0, 581.0, 742.0, 742.0, 0.09837831120684298, 9.341722484492472, 0.05694575148085247], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 484.33333333333326, 85, 746, 578.0, 731.0, 746.0, 746.0, 0.08955277344939372, 17.562371641024722, 0.047604062188430975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 19, 0, 0.0, 178.47368421052633, 83, 728, 88.0, 598.0, 728.0, 728.0, 0.09837729244980169, 3.0685867713608173, 0.05704123335352657], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 623.3846153846155, 249, 1303, 491.0, 1241.3999999999999, 1303.0, 1303.0, 0.07250135242907416, 0.013735607784414442, 0.049588702964747614], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c721d4b4-fb48-4378-bd75-78026a3170ee", 1, 0, 0.0, 484.0, 484, 484, 484.0, 484.0, 484.0, 484.0, 2.066115702479339, 0.37327285640495866, 1.4244899276859504], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c721d4b4-fb48-4378-bd75-78026a3170ee", 3, 0, 0.0, 765.3333333333334, 260, 1569, 467.0, 1569.0, 1569.0, 1569.0, 0.026264872484044088, 0.026341820352649686, 0.016843033461447544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 14, 0, 0.0, 348.2857142857143, 171, 1167, 179.0, 964.0, 1167.0, 1167.0, 0.10178191044645908, 17.530428928963495, 0.22518963696573582], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 465.0, 169, 1153, 427.0, 1007.4000000000003, 1149.7, 1153.0, 0.09865917483345392, 0.060602168916252454, 0.044608591745985506], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 98.73333333333335, 81, 262, 86.0, 168.40000000000006, 262.0, 262.0, 0.0896378630333453, 0.06661563844567946, 0.044994005467909645], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 131.20000000000002, 83, 257, 87.0, 257.0, 257.0, 257.0, 0.08963732737344703, 0.11373903063206267, 0.046102531656916114], "isController": false}, {"data": ["login", 21, 0, 0.0, 2064.285714285714, 1406, 3642, 1950.0, 3108.4000000000005, 3606.9999999999995, 3642.0, 0.09641829009049545, 27.59682559280031, 0.18354179245044788], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 19, 0, 0.0, 98.0, 85, 254, 89.0, 97.0, 254.0, 254.0, 0.09899751985160793, 0.08014545308299117, 0.03519052463475125], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4b097309-126d-416e-8fe5-8f58927a7f40", 3, 0, 0.0, 435.6666666666667, 186, 588, 533.0, 588.0, 588.0, 588.0, 0.04466412577417818, 0.028714729298177703, 0.028642033780967125], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a7c97874-082c-48d8-8c72-fe8605ddb787", 1, 0, 0.0, 491.0, 491, 491, 491.0, 491.0, 491.0, 491.0, 2.0366598778004072, 0.3679512474541752, 1.404181517311609], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 746.8000000000001, 171, 1604, 835.0, 1258.4, 1604.0, 1604.0, 0.08950361296250992, 71.43119610204306, 0.18602883097839382], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ffc33031-4b47-4bc5-992f-07eb03661fb2", 1, 0, 0.0, 400.0, 400, 400, 400.0, 400.0, 400.0, 400.0, 2.5, 0.45166015625, 1.7236328125], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/eeaa918d-325c-4064-8302-1b3486e5bb43", 3, 0, 0.0, 263.3333333333333, 183, 417, 190.0, 417.0, 417.0, 417.0, 0.01986715495718628, 0.023831531906650865, 0.012740330490122714], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 250.72222222222223, 171, 366, 180.5, 348.90000000000003, 366.0, 366.0, 0.10303672114256275, 0.15968679341137412, 0.23173200077277542], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, 28.571428571428573, 655.5714285714286, 83, 1026, 851.0, 1026.0, 1026.0, 1026.0, 0.07834183901871251, 66.95175751522069, 0.14101093847927298], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/aa60fd51-5414-42b4-94f7-ce3102c4844a", 1, 0, 0.0, 260.0, 260, 260, 260.0, 260.0, 260.0, 260.0, 3.8461538461538463, 1.2282151442307692, 2.294921875], "isController": false}, {"data": ["register", 23, 5, 21.73913043478261, 871.3043478260869, 161, 2076, 726.0, 1639.2000000000003, 2005.999999999999, 2076.0, 0.09359409461956035, 0.02962965223689886, 0.042227023158434455], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c147ec1a-4900-42a6-a82f-4f3436af77eb", 1, 0, 0.0, 1303.0, 1303, 1303, 1303.0, 1303.0, 1303.0, 1303.0, 0.7674597083653109, 0.1386523887183423, 0.5291274942440523], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 16, 0, 0.0, 122.625, 84, 441, 90.5, 314.3000000000001, 441.0, 441.0, 0.0726087883862243, 0.05637108082719562, 0.02581015524666567], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 19, 0, 0.0, 275.2631578947369, 171, 829, 175.0, 687.0, 829.0, 829.0, 0.09833350584825587, 12.519625257155056, 0.21850598572870303], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6a577678-e3ab-4e78-955d-62a6c3f140d4", 3, 0, 0.0, 365.6666666666667, 181, 619, 297.0, 619.0, 619.0, 619.0, 0.024695423114916036, 0.02918915407886072, 0.015836583182416857], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 14, 0, 0.0, 319.7857142857143, 171, 784, 345.5, 572.5, 784.0, 784.0, 0.11487933566921317, 9.982153636238687, 0.2562668216170087], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 86.11111111111111, 83, 93, 85.0, 93.0, 93.0, 93.0, 0.039153416135557825, 0.029097411796054205, 0.019653179583668676], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 102.88888888888889, 83, 251, 84.0, 251.0, 251.0, 251.0, 0.039154438155564936, 0.010476871147094523, 0.022330265510595627], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 85.33333333333333, 82, 88, 85.0, 88.0, 88.0, 88.0, 0.039154438155564936, 0.01055334465911711, 0.023018527118798916], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 141.77777777777777, 85, 257, 87.0, 257.0, 257.0, 257.0, 0.0391255015671937, 0.010545545344282677, 0.023039724067400198], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 250.0, 250, 250, 250.0, 250.0, 250.0, 250.0, 4.0, 1.1796875, 2.47265625], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 846.8771929824564, 649, 1456, 759.0, 1206.4, 1271.9999999999995, 1456.0, 0.24863685932388224, 297.4561239094875, 0.490960673391494], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, 21.73913043478261, 871.3043478260869, 161, 2076, 726.0, 1639.2000000000003, 2005.999999999999, 2076.0, 0.0927228674748338, 0.02935384255657103, 0.04183394997399729], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 11, 0, 0.0, 111.90909090909092, 84, 258, 85.0, 248.00000000000003, 258.0, 258.0, 0.06921852287672181, 0.018656554994116427, 0.04076051688931958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 11, 0, 0.0, 94.63636363636364, 84, 174, 87.0, 157.40000000000006, 174.0, 174.0, 0.06921721620941354, 0.018656202806443496, 0.04069215249811226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 16, 0, 0.0, 130.9375, 82, 313, 86.0, 273.80000000000007, 313.0, 313.0, 0.07080021948068038, 0.019082871656902138, 0.04162278528063437], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 16, 0, 0.0, 106.4375, 82, 252, 85.5, 249.9, 252.0, 252.0, 0.07080053277400913, 0.01908295609924465, 0.04169211060813233], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 16, 0, 0.0, 97.9375, 83, 250, 88.5, 140.1000000000001, 250.0, 250.0, 0.07085132292704528, 0.05265415697996236, 0.035564042953614525], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 11, 0, 0.0, 94.9090909090909, 82, 193, 85.0, 172.00000000000006, 193.0, 193.0, 0.06921721620941354, 0.018521012931034486, 0.039475443619431165], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 16, 0, 0.0, 106.3125, 81, 243, 87.0, 241.6, 243.0, 243.0, 0.0708475581946271, 0.018957256782546703, 0.04040524803287327], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 11, 0, 0.0, 88.0909090909091, 84, 91, 89.0, 90.8, 91.0, 91.0, 0.06921634512528158, 0.05143910023470633, 0.03474336073671361], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6323fec-a673-4693-bb16-618f4491be02", 1, 0, 0.0, 323.0, 323, 323, 323.0, 323.0, 323.0, 323.0, 3.0959752321981426, 0.9886561532507739, 1.8473055340557274], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9f3f8f0d-73de-4771-a871-e9cc9f38dc46", 3, 0, 0.0, 704.6666666666666, 254, 1423, 437.0, 1423.0, 1423.0, 1423.0, 0.07983182096383618, 0.03612182003246494, 0.05119423414673089], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 566.4615384615385, 83, 1378, 437.0, 1298.8, 1378.0, 1378.0, 0.07300745799263186, 0.013677929705049871, 0.0496880686157786], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 11, 0, 0.0, 137.45454545454547, 86, 270, 92.0, 266.40000000000003, 270.0, 270.0, 0.06526679284913285, 0.05137210452773543, 0.02320030527059019], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=25bbb1d2-db92-496d-9c2f-f588ae521132", 1, 0, 0.0, 249.0, 249, 249, 249.0, 249.0, 249.0, 249.0, 4.016064257028112, 0.725558483935743, 2.7688880522088355], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1135.5238095238094, 771, 3057, 931.0, 1659.2, 2920.2999999999984, 3057.0, 0.09938334997610067, 0.05143864793684898, 0.04571245882689787], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 11, 0, 0.0, 202.54545454545456, 174, 343, 177.0, 333.8, 343.0, 343.0, 0.06917803911703667, 0.10721244929564179, 0.15558303133450727], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4b097309-126d-416e-8fe5-8f58927a7f40", 1, 0, 0.0, 1149.0, 1149, 1149, 1149.0, 1149.0, 1149.0, 1149.0, 0.8703220191470844, 0.15723591166231504, 0.6000462358572671], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7dbcfac9-0074-4ee7-a1ea-cc4110588caf", 1, 0, 0.0, 498.0, 498, 498, 498.0, 498.0, 498.0, 498.0, 2.008032128514056, 0.3627792419678715, 1.3844440261044177], "isController": false}, {"data": ["addBook", 59, 9, 15.254237288135593, 948.0847457627119, 431, 3779, 740.0, 1475.0, 1995.0, 3779.0, 0.2868282627930267, 88.34450072132447, 1.0430662457826523], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 145.2982456140351, 83, 357, 89.0, 347.0, 353.0, 357.0, 0.24935364909379634, 0.18531067085974512, 0.12053716435686444], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 527.2280701754386, 403, 789, 500.0, 691.0, 782.4, 789.0, 0.24927949479355724, 73.2964483275314, 0.1253700584166816], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 128.5964912280702, 83, 386, 88.0, 257.8, 269.5, 386.0, 0.24966054925320835, 0.44178214379571634, 0.12141694680478297], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 692.5964912280701, 563, 1115, 622.0, 881.0000000000001, 967.3999999999993, 1115.0, 0.24903335736286783, 224.08065270905695, 0.12500307195753327], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 14, 0, 0.0, 95.78571428571428, 86, 159, 90.5, 130.0, 159.0, 159.0, 0.11840825474690236, 0.08845929187634795, 0.04209043430456295], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 9, 5.142857142857143, 175.0457142857144, 83, 3427, 90.0, 290.0, 339.79999999999984, 2342.480000000013, 0.7228686733501039, 1.5588469315257485, 0.3469325906890384], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 89.33333333333333, 85, 104, 88.0, 104.0, 104.0, 104.0, 0.038293961467764995, 0.029655382269470353, 0.013612306615494587], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/29eff31a-864b-43a6-8259-19fe5f3d670f", 3, 0, 0.0, 633.3333333333333, 260, 1378, 262.0, 1378.0, 1378.0, 1378.0, 0.03139750285193984, 0.026174806251242817, 0.02013446634710986], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 116.16666666666666, 85, 260, 90.5, 251.9, 260.0, 260.0, 0.10362157401170924, 0.08409133594114294, 0.03683423138697477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 247.22222222222223, 170, 350, 175.0, 350.0, 350.0, 350.0, 0.03911036946262352, 0.06061343392303079, 0.08796013757072459], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=46a87f0c-3077-4480-a6b9-fa1592308679", 1, 0, 0.0, 973.0, 973, 973, 973.0, 973.0, 973.0, 973.0, 1.027749229188078, 0.18567735097636176, 0.7085849177800617], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 16, 0, 0.0, 240.5625, 170, 507, 177.5, 434.9000000000001, 507.0, 507.0, 0.07077297357071768, 0.10968428618821188, 0.15917007630211213], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b1ac883e-fd06-4f00-90fa-d8392b14009b", 1, 0, 0.0, 185.0, 185, 185, 185.0, 185.0, 185.0, 185.0, 5.405405405405405, 1.7261402027027026, 3.2252956081081083], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=eeaa918d-325c-4064-8302-1b3486e5bb43", 1, 0, 0.0, 659.0, 659, 659, 659.0, 659.0, 659.0, 659.0, 1.5174506828528074, 0.27414880500758726, 1.0462111153262519], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 14, 0, 0.0, 101.49999999999999, 85, 264, 90.0, 178.0, 264.0, 264.0, 0.11233520826145219, 0.09313729669333291, 0.03993165606168808], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9f3f8f0d-73de-4771-a871-e9cc9f38dc46", 1, 0, 0.0, 385.0, 385, 385, 385.0, 385.0, 385.0, 385.0, 2.5974025974025974, 0.4692573051948052, 1.7907873376623376], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 87.46666666666667, 85, 91, 87.0, 90.4, 91.0, 91.0, 0.09103488456776636, 0.07067649729626393, 0.0323600566236982], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ffc33031-4b47-4bc5-992f-07eb03661fb2", 3, 0, 0.0, 280.0, 185, 415, 240.0, 415.0, 415.0, 415.0, 0.022777140861431466, 0.02692180939708908, 0.01460643473210286], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 14, 0, 0.0, 87.07142857142857, 85, 90, 87.0, 90.0, 90.0, 90.0, 0.11496234983043054, 0.08543588693452894, 0.05770571075472783], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 14, 0, 0.0, 163.0, 84, 272, 93.5, 272.0, 272.0, 272.0, 0.11496140581376252, 0.043094489037608805, 0.06487428662341928], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 14, 0, 0.0, 190.28571428571428, 84, 694, 94.5, 478.0, 694.0, 694.0, 0.11496423791027863, 7.417703376355962, 0.06688070202090707], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 14, 0, 0.0, 188.57142857142856, 83, 639, 94.0, 456.0, 639.0, 639.0, 0.11496329386260244, 2.4432747242933863, 0.0669924216607269], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 5, 27.77777777777778, 0.380517503805175], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 5.555555555555555, 0.076103500761035], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 5.555555555555555, 0.076103500761035], "isController": false}, {"data": ["401/Unauthorized", 11, 61.111111111111114, 0.837138508371385], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1314, 18, "401/Unauthorized", 11, "406/Not Acceptable", 5, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, "406/Not Acceptable", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 9, "401/Unauthorized", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
