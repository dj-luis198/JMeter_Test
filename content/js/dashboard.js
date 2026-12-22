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

    var data = {"OkPercent": 99.08466819221968, "KoPercent": 0.9153318077803204};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.838688524590164, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.49137931034482757, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7ec9edf9-655d-4d0d-bee7-56047d80c904"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d5aefbca-4a36-4389-aaae-47bdef10f4c1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0be2f1a9-337e-487e-ad0c-a8affb5be35c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e6a06ab0-2991-47e8-8676-3660d2eb9ac5"], "isController": false}, {"data": [0.8214285714285714, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.8214285714285714, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.625, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d82f3b2f-7ce3-4dd1-b608-7e37cd6d64a8"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4b2ec67b-8860-4c01-b8d6-d327232334ff"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=910788ba-fff4-49a2-a7e9-5f7690cce96c"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/11e03206-fca4-4cb8-873c-0e758af6cea1"], "isController": false}, {"data": [0.8636363636363636, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.13636363636363635, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/81f67c52-b0a0-42da-ad13-f4ec721ff72e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a9648242-4fca-46e6-a043-a7405f5adc4c"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/79adf6ce-919f-4018-9121-e73f46e44994"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/612c8fdb-3aae-49e6-a2c5-00190daa9159"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=45329e6e-f258-4e63-9c1e-2fd5267d1937"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/533a913d-226e-4b87-b44d-0abc73eca6c7"], "isController": false}, {"data": [0.45652173913043476, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/45329e6e-f258-4e63-9c1e-2fd5267d1937"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0be2f1a9-337e-487e-ad0c-a8affb5be35c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.45652173913043476, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.8076923076923077, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.45454545454545453, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=79adf6ce-919f-4018-9121-e73f46e44994"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4b2ec67b-8860-4c01-b8d6-d327232334ff"], "isController": false}, {"data": [0.43859649122807015, 500, 1500, "addBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=08dc14df-23a6-4f13-b8c4-81e0ced13996"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/71aaa80e-e891-4a61-a060-b3cdc924dc79"], "isController": false}, {"data": [0.9913793103448276, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8362068965517241, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d82f3b2f-7ce3-4dd1-b608-7e37cd6d64a8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e6a06ab0-2991-47e8-8676-3660d2eb9ac5"], "isController": false}, {"data": [0.9622093023255814, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/08dc14df-23a6-4f13-b8c4-81e0ced13996"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/983674b2-9369-437d-9af6-0e9035965ce6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=612c8fdb-3aae-49e6-a2c5-00190daa9159"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d5aefbca-4a36-4389-aaae-47bdef10f4c1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a9648242-4fca-46e6-a043-a7405f5adc4c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=81f67c52-b0a0-42da-ad13-f4ec721ff72e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=533a913d-226e-4b87-b44d-0abc73eca6c7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/910788ba-fff4-49a2-a7e9-5f7690cce96c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2985bea7-ff03-4729-ad3e-100d2b3c3fdb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1311, 12, 0.9153318077803204, 267.2440884820754, 0, 2410, 87.0, 647.0, 804.0, 1198.6399999999937, 5.141478910524149, 735.2668914654294, 3.7476430905249325], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1179.5344827586207, 952, 1795, 1156.0, 1397.5, 1454.8999999999999, 1795.0, 0.2477668940711091, 298.1464531621784, 1.2182678824687834], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/7ec9edf9-655d-4d0d-bee7-56047d80c904", 1, 0, 0.0, 239.0, 239, 239, 239.0, 239.0, 239.0, 239.0, 4.184100418410042, 1.3361336297071131, 2.496567730125523], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d5aefbca-4a36-4389-aaae-47bdef10f4c1", 1, 0, 0.0, 2352.0, 2352, 2352, 2352.0, 2352.0, 2352.0, 2352.0, 0.42517006802721086, 0.07681295174319729, 0.29313483205782315], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0be2f1a9-337e-487e-ad0c-a8affb5be35c", 3, 0, 0.0, 329.0, 257, 420, 310.0, 420.0, 420.0, 420.0, 0.04549245583440746, 0.0282995062173023, 0.029173222003184476], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e6a06ab0-2991-47e8-8676-3660d2eb9ac5", 1, 0, 0.0, 187.0, 187, 187, 187.0, 187.0, 187.0, 187.0, 5.347593582887701, 0.9661179812834224, 3.6869151069518717], "isController": false}, {"data": ["deleteBook", 14, 0, 0.0, 516.7857142857143, 431, 835, 456.5, 741.0, 835.0, 835.0, 0.07375874567984489, 0.013325554639425103, 0.05013289745426958], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 0, 0.0, 516.7857142857143, 431, 835, 456.5, 741.0, 835.0, 835.0, 0.07621619267453508, 0.01376952699686425, 0.05180319345847307], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 113.00000000000001, 77, 243, 82.0, 241.8, 243.0, 243.0, 0.09757874604806079, 0.035880518078089015, 0.05510403927219266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 93.0, 79, 243, 82.0, 148.20000000000005, 243.0, 243.0, 0.09757811127807811, 0.07251654558849359, 0.048979637887629046], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 134.2, 80, 400, 82.0, 305.80000000000007, 400.0, 400.0, 0.09757874604806079, 1.937306570464865, 0.05690187684586461], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 166.13333333333333, 78, 716, 81.0, 624.8000000000001, 716.0, 716.0, 0.0975800156128025, 11.729816691874838, 0.05624827202055686], "isController": false}, {"data": ["goToProfile", 14, 0, 0.0, 225.2857142857143, 183, 339, 204.5, 324.5, 339.0, 339.0, 0.0733068730429683, 0.15348626543371488, 0.047391748002387706], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 83.3125, 78, 93, 82.5, 90.9, 93.0, 93.0, 0.11254765689846795, 0.08364137392552158, 0.05649364809161379], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 91.1875, 78, 242, 81.0, 133.5000000000001, 242.0, 242.0, 0.11255082373134118, 0.05124689605931429, 0.06300757783592904], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 524.25, 402, 577, 559.0, 577.0, 577.0, 577.0, 0.04474172837296705, 13.155553706852196, 0.025516766962707767], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 1, 25.0, 463.5, 0, 720, 567.0, 720.0, 720.0, 720.0, 0.04466129986713264, 30.160748404754194, 0.019070462272366938], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 161.75, 81, 242, 162.0, 242.0, 242.0, 242.0, 0.044821944824185916, 0.07931383205217274, 0.02481840108917326], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 18, 0, 0.0, 91.7777777777778, 80, 241, 83.0, 103.30000000000021, 241.0, 241.0, 0.09562210145504964, 0.07106290938212186, 0.04799781264442921], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 18, 0, 0.0, 107.72222222222221, 79, 242, 81.5, 241.1, 242.0, 242.0, 0.0956231174198758, 0.025586654465865204, 0.05453505915352291], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 18, 0, 0.0, 125.83333333333333, 79, 244, 82.0, 243.1, 244.0, 244.0, 0.0956231174198758, 0.025773418367075897, 0.05621593426441917], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 18, 0, 0.0, 112.99999999999999, 80, 329, 82.0, 249.80000000000013, 329.0, 329.0, 0.09562362541038473, 0.025773555286392757, 0.05630961535396679], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 82.75, 82, 84, 82.5, 84.0, 84.0, 84.0, 0.04490244942861633, 0.033369886733571316, 0.025213777755326554], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 460.3333333333333, 81, 806, 558.0, 800.0, 806.0, 806.0, 0.07980124170732096, 47.87736801872137, 0.042342455723611054], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 171.8125, 79, 730, 82.0, 608.2000000000002, 730.0, 730.0, 0.11255082373134118, 12.685722598270939, 0.0649585320558815], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 394.33333333333337, 81, 638, 549.0, 595.4, 638.0, 638.0, 0.07973464310773745, 15.636918668006208, 0.04238498443845549], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 175.24999999999997, 78, 634, 83.0, 585.0, 634.0, 634.0, 0.11254924029262803, 4.163195299310636, 0.06506752954417558], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d82f3b2f-7ce3-4dd1-b608-7e37cd6d64a8", 3, 0, 0.0, 264.0, 183, 426, 183.0, 426.0, 426.0, 426.0, 0.06707507937217726, 0.030349726669051558, 0.04301364139426732], "isController": false}, {"data": ["deleteBooks", 13, 0, 0.0, 710.9230769230769, 187, 2352, 539.0, 2051.6, 2352.0, 2352.0, 0.08282153869677122, 0.014962875643459647, 0.05710156867179735], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4b2ec67b-8860-4c01-b8d6-d327232334ff", 1, 0, 0.0, 843.0, 843, 843, 843.0, 843.0, 843.0, 843.0, 1.1862396204033216, 0.21431086892052195, 0.8178566132858838], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 18, 0, 0.0, 241.38888888888886, 163, 484, 167.5, 424.6000000000001, 484.0, 484.0, 0.09557995794481851, 0.14813026685393257, 0.21496156557316112], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=910788ba-fff4-49a2-a7e9-5f7690cce96c", 1, 0, 0.0, 566.0, 566, 566, 566.0, 566.0, 566.0, 566.0, 1.7667844522968197, 0.31919445671378094, 1.2181150618374559], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/11e03206-fca4-4cb8-873c-0e758af6cea1", 1, 0, 0.0, 568.0, 568, 568, 568.0, 568.0, 568.0, 568.0, 1.7605633802816902, 0.5622111575704226, 1.0504924075704227], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 378.00000000000006, 103, 769, 340.5, 686.4, 760.2999999999998, 769.0, 0.09917817358885238, 0.06092096795643373, 0.04484325622230337], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 82.13333333333333, 78, 84, 82.0, 84.0, 84.0, 84.0, 0.07979996808001277, 0.05930446846571261, 0.04005584335266266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 156.33333333333334, 81, 246, 83.0, 245.4, 246.0, 246.0, 0.07980166625879148, 0.10125875490780246, 0.04104382574508156], "isController": false}, {"data": ["login", 22, 1, 4.545454545454546, 1914.5454545454545, 1259, 3390, 1808.0, 2946.2999999999997, 3344.5499999999993, 3390.0, 0.09991507218863965, 17.794507126328984, 0.1782886180269498], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/81f67c52-b0a0-42da-ad13-f4ec721ff72e", 3, 0, 0.0, 304.3333333333333, 213, 433, 267.0, 433.0, 433.0, 433.0, 0.04526798647996137, 0.029633437764063252, 0.02902927518408981], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 83.56250000000001, 80, 85, 84.0, 85.0, 85.0, 85.0, 0.11150991392828519, 0.09027511586576993, 0.03963828971669512], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a9648242-4fca-46e6-a043-a7405f5adc4c", 3, 0, 0.0, 354.3333333333333, 225, 546, 292.0, 546.0, 546.0, 546.0, 0.052113189848350616, 0.03350375974950927, 0.0334189401045738], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/79adf6ce-919f-4018-9121-e73f46e44994", 3, 0, 0.0, 901.6666666666666, 203, 2099, 403.0, 2099.0, 2099.0, 2099.0, 0.023094154869402552, 0.027296509222265845, 0.014809728220287446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 560.5333333333333, 164, 888, 648.0, 882.6, 888.0, 888.0, 0.07969820944689442, 63.60568293893789, 0.1656487849343818], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/612c8fdb-3aae-49e6-a2c5-00190daa9159", 3, 0, 0.0, 313.66666666666663, 178, 578, 185.0, 578.0, 578.0, 578.0, 0.021255039215547354, 0.029301787460235363, 0.013630347413615978], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 292.5333333333333, 161, 800, 167.0, 708.8000000000001, 800.0, 800.0, 0.09752608822860116, 13.76793438729235, 0.21711618404798283], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 4, 1, 25.0, 687.0, 643, 804, 650.5, 804.0, 804.0, 804.0, 0.044619949579456974, 43.364686691263415, 0.09426182219507842], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=45329e6e-f258-4e63-9c1e-2fd5267d1937", 1, 0, 0.0, 1601.0, 1601, 1601, 1601.0, 1601.0, 1601.0, 1601.0, 0.6246096189881324, 0.11284451124297315, 0.43063905371642724], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/533a913d-226e-4b87-b44d-0abc73eca6c7", 3, 0, 0.0, 653.3333333333334, 206, 1056, 698.0, 1056.0, 1056.0, 1056.0, 0.015796374205574015, 0.02177657707050975, 0.01012983632323594], "isController": false}, {"data": ["register", 23, 5, 21.73913043478261, 731.9565217391305, 291, 1728, 723.0, 1216.2000000000003, 1638.5999999999988, 1728.0, 0.09287075621022708, 0.02940066059372678, 0.04190067321203605], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 101.77777777777777, 82, 247, 84.0, 242.5, 247.0, 247.0, 0.08241305422778969, 0.06398279112411406, 0.02929526537003461], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 276.93750000000006, 161, 814, 170.5, 697.8000000000001, 814.0, 814.0, 0.11248119455028613, 16.97336008130281, 0.24937542180447955], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/45329e6e-f258-4e63-9c1e-2fd5267d1937", 3, 0, 0.0, 310.6666666666667, 183, 477, 272.0, 477.0, 477.0, 477.0, 0.036035603175937826, 0.030041399652857022, 0.02310876896373617], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 21, 0, 0.0, 291.4285714285714, 163, 802, 167.0, 710.6, 794.5999999999999, 802.0, 0.10425561490954585, 17.95648794172111, 0.23066263906954346], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0be2f1a9-337e-487e-ad0c-a8affb5be35c", 1, 0, 0.0, 640.0, 640, 640, 640.0, 640.0, 640.0, 640.0, 1.5625, 0.28228759765625, 1.0772705078125], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 11, 0, 0.0, 98.27272727272727, 82, 242, 83.0, 211.80000000000013, 242.0, 242.0, 0.04998568591721462, 0.03714756541308625, 0.025090471251414368], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 11, 0, 0.0, 125.09090909090908, 81, 241, 83.0, 240.8, 241.0, 241.0, 0.049950503591895304, 0.013365662093925111, 0.028487396579752793], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 11, 0, 0.0, 125.27272727272727, 80, 242, 82.0, 241.8, 242.0, 242.0, 0.049950276769942646, 0.013463160535648605, 0.029365299429204565], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 11, 0, 0.0, 81.63636363636364, 80, 83, 82.0, 83.0, 83.0, 83.0, 0.0499863673543579, 0.013472888075979279, 0.029435331557302553], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 791.4137931034483, 625, 1450, 652.5, 1062.1, 1118.75, 1450.0, 0.2500722191322494, 299.173313252103, 0.49379494832559406], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, 21.73913043478261, 731.9565217391305, 291, 1728, 723.0, 1216.2000000000003, 1638.5999999999988, 1728.0, 0.09366308167827954, 0.02965149188999882, 0.04225814817906752], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 1, 0, 0.0, 78.0, 78, 78, 78.0, 78.0, 78.0, 78.0, 12.82051282051282, 3.4555288461538463, 7.549579326923077], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 1, 0, 0.0, 81.0, 81, 81, 81.0, 81.0, 81.0, 81.0, 12.345679012345679, 3.3275462962962963, 7.257908950617284], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 117.1111111111111, 80, 243, 81.5, 242.1, 243.0, 243.0, 0.08080010055123624, 0.021778152101700393, 0.04750162161312912], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 116.77777777777777, 79, 240, 82.0, 240.0, 240.0, 240.0, 0.08080082596399875, 0.021778347623109037, 0.04758095513309692], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 82.22222222222223, 81, 86, 82.0, 84.2, 86.0, 86.0, 0.08079864976478615, 0.060046652803713144, 0.04055713474521492], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 1, 0, 0.0, 81.0, 81, 81, 81.0, 81.0, 81.0, 81.0, 12.345679012345679, 3.3034336419753085, 7.040895061728395], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 81.3888888888889, 80, 83, 81.0, 83.0, 83.0, 83.0, 0.08079937515149882, 0.021620145304209647, 0.04608089364108917], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 1, 0, 0.0, 80.0, 80, 80, 80.0, 80.0, 80.0, 80.0, 12.5, 9.28955078125, 6.2744140625], "isController": false}, {"data": ["deleteAccount", 13, 0, 0.0, 509.923076923077, 403, 764, 433.0, 737.6, 764.0, 764.0, 0.08013166248543761, 0.014476911679498005, 0.05454274292221681], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 1, 0, 0.0, 82.0, 82, 82, 82.0, 82.0, 82.0, 82.0, 12.195121951219512, 9.59889481707317, 4.334984756097561], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1087.9545454545455, 775, 2410, 982.0, 1545.9999999999998, 2289.8499999999985, 2410.0, 0.0988608533489114, 0.05116821511222954, 0.045472130788415305], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=79adf6ce-919f-4018-9121-e73f46e44994", 1, 0, 0.0, 401.0, 401, 401, 401.0, 401.0, 401.0, 401.0, 2.493765586034913, 0.45053382169576056, 1.7193344763092269], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 1, 0, 0.0, 162.0, 162, 162, 162.0, 162.0, 162.0, 162.0, 6.172839506172839, 9.566695601851851, 13.88286072530864], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4b2ec67b-8860-4c01-b8d6-d327232334ff", 3, 0, 0.0, 285.3333333333333, 198, 429, 229.0, 429.0, 429.0, 429.0, 0.032397758075141204, 0.027008677874491085, 0.020775906057300834], "isController": false}, {"data": ["addBook", 57, 5, 8.771929824561404, 839.8421052631577, 434, 2735, 696.0, 1229.6000000000001, 1392.3999999999965, 2735.0, 0.27103879183269775, 96.32113505221064, 0.9841083819340758], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=08dc14df-23a6-4f13-b8c4-81e0ced13996", 1, 0, 0.0, 603.0, 603, 603, 603.0, 603.0, 603.0, 603.0, 1.658374792703151, 0.2996087271973466, 1.1433716832504146], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/71aaa80e-e891-4a61-a060-b3cdc924dc79", 2, 0, 0.0, 197.0, 184, 210, 197.0, 210.0, 210.0, 210.0, 0.018620586920899747, 0.02616701619060033, 0.011574222241360047], "isController": false}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 163.63793103448273, 81, 609, 83.0, 325.1, 334.2, 609.0, 0.2506785609321785, 0.18629529772401154, 0.12117762466936362], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 465.7758620689654, 394, 713, 403.0, 619.1, 643.8, 713.0, 0.2509432003045931, 73.785632987998, 0.12620678530943893], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d82f3b2f-7ce3-4dd1-b608-7e37cd6d64a8", 1, 0, 0.0, 188.0, 188, 188, 188.0, 188.0, 188.0, 188.0, 5.319148936170213, 0.9609790558510638, 3.6673038563829787], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 122.34482758620689, 79, 289, 83.0, 244.1, 245.25, 289.0, 0.2512867615201983, 0.4446597772212883, 0.12220781956744016], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 623.1724137931035, 542, 812, 562.5, 738.8000000000001, 799.35, 812.0, 0.25076851903895125, 225.64195423528574, 0.1258740417832236], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 21, 0, 0.0, 84.23809523809524, 82, 95, 84.0, 87.4, 94.29999999999998, 95.0, 0.10542009909489314, 0.07875622637460279, 0.0374735508501378], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e6a06ab0-2991-47e8-8676-3660d2eb9ac5", 3, 0, 0.0, 331.33333333333337, 183, 626, 185.0, 626.0, 626.0, 626.0, 0.06086427267194157, 0.02753949837695273, 0.03903079985798336], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 5, 2.9069767441860463, 149.02325581395348, 80, 1918, 85.0, 245.0, 327.2499999999998, 1233.2600000000095, 0.6978367062107467, 1.5278371740554861, 0.33383067722618026], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 11, 0, 0.0, 98.45454545454545, 83, 242, 84.0, 211.2000000000001, 242.0, 242.0, 0.052449636428656576, 0.04061773602336393, 0.018644206699249016], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 94.60000000000002, 81, 240, 84.0, 150.60000000000005, 240.0, 240.0, 0.09230030828302965, 0.07490386346015396, 0.0328098752099832], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/08dc14df-23a6-4f13-b8c4-81e0ced13996", 3, 0, 0.0, 445.0, 232, 764, 339.0, 764.0, 764.0, 764.0, 0.03899446278628435, 0.03250807916525853, 0.025006214742506565], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 11, 0, 0.0, 225.36363636363635, 164, 485, 168.0, 452.8000000000001, 485.0, 485.0, 0.04993100443024184, 0.07738330471757209, 0.11229599922153025], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 218.6111111111111, 164, 326, 167.5, 325.1, 326.0, 326.0, 0.08076855769791663, 0.1251754893228454, 0.1816503792756855], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/983674b2-9369-437d-9af6-0e9035965ce6", 1, 0, 0.0, 226.0, 226, 226, 226.0, 226.0, 226.0, 226.0, 4.424778761061947, 1.4129908738938053, 2.6401756084070795], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=612c8fdb-3aae-49e6-a2c5-00190daa9159", 1, 0, 0.0, 453.0, 453, 453, 453.0, 453.0, 453.0, 453.0, 2.207505518763797, 0.3988169150110375, 1.5219715783664458], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d5aefbca-4a36-4389-aaae-47bdef10f4c1", 3, 0, 0.0, 302.6666666666667, 193, 419, 296.0, 419.0, 419.0, 419.0, 0.03974404832876277, 0.02555159357073778, 0.025486905992077685], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 18, 0, 0.0, 94.77777777777776, 82, 243, 84.0, 114.30000000000021, 243.0, 243.0, 0.09560077117955418, 0.07926274876117334, 0.033983086630232154], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a9648242-4fca-46e6-a043-a7405f5adc4c", 1, 0, 0.0, 403.0, 403, 403, 403.0, 403.0, 403.0, 403.0, 2.4813895781637716, 0.44829792183622824, 1.710801799007444], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=81f67c52-b0a0-42da-ad13-f4ec721ff72e", 1, 0, 0.0, 466.0, 466, 466, 466.0, 466.0, 466.0, 466.0, 2.1459227467811157, 0.3876911212446352, 1.4795131437768239], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=533a913d-226e-4b87-b44d-0abc73eca6c7", 1, 0, 0.0, 539.0, 539, 539, 539.0, 539.0, 539.0, 539.0, 1.8552875695732838, 0.3351837894248608, 1.2791338126159555], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 83.6, 81, 85, 84.0, 85.0, 85.0, 85.0, 0.08004696088371845, 0.06214583388921501, 0.028454193126634292], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/910788ba-fff4-49a2-a7e9-5f7690cce96c", 3, 0, 0.0, 300.0, 206, 410, 284.0, 410.0, 410.0, 410.0, 0.021664873296599337, 0.025987974641265805, 0.01389316419085309], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2985bea7-ff03-4729-ad3e-100d2b3c3fdb", 1, 0, 0.0, 191.0, 191, 191, 191.0, 191.0, 191.0, 191.0, 5.235602094240838, 1.6719159031413613, 3.1239774214659684], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 21, 0, 0.0, 90.3809523809524, 80, 244, 83.0, 84.0, 227.99999999999977, 244.0, 0.10429755596060532, 0.07751019539650454, 0.05235248414428822], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 21, 0, 0.0, 135.42857142857142, 80, 249, 82.0, 246.8, 248.9, 249.0, 0.10429962799799347, 0.05028732064188971, 0.05823201886829937], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 21, 0, 0.0, 164.52380952380955, 80, 719, 82.0, 559.4, 703.2999999999997, 719.0, 0.10429910998092816, 13.431027673720102, 0.06003601113020502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 21, 0, 0.0, 169.09523809523813, 80, 644, 82.0, 559.0, 635.4999999999999, 644.0, 0.10429910998092816, 4.4051532296716065, 0.06013786572979577], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 5, 41.666666666666664, 0.38138825324180015], "isController": false}, {"data": ["Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, 8.333333333333334, 0.07627765064836003], "isController": false}, {"data": ["401/Unauthorized", 5, 41.666666666666664, 0.38138825324180015], "isController": false}, {"data": ["Assertion failed", 1, 8.333333333333334, 0.07627765064836003], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1311, 12, "406/Not Acceptable", 5, "401/Unauthorized", 5, "Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, "Assertion failed", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 1, "Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 4, 1, "Assertion failed", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 5, "406/Not Acceptable", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
