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

    var data = {"OkPercent": 98.97435897435898, "KoPercent": 1.0256410256410255};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8328065739570164, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.4827586206896552, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/48a3fb94-b260-4cd1-83f1-7e68676c61fa"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=23ea14ad-e4ea-43bf-b54c-e1b4a5b5f58f"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dda7f731-a067-40d4-8429-04f6a0ed90e2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7688cc47-4999-4b52-8e88-f6de4a52354d"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7a85cafc-8518-49c4-b82d-b507275e1aba"], "isController": false}, {"data": [0.6923076923076923, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6923076923076923, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/77124a5d-78d9-4e64-bca1-616cad53da65"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fb17313e-6af0-43d6-ba7e-e821528d1eca"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7894736842105263, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5384615384615384, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f6e6ff23-73ab-439d-8629-b3e12b201ced"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=eb1b3b7c-252e-4937-8cbb-b0d3ff4b15e7"], "isController": false}, {"data": [0.09523809523809523, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d0c4da35-c384-42bd-83ef-c7672bcc0dd2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=975d305e-d39d-40ae-bd97-74e944d57f0b"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f6a866ca-c23d-42e8-b6f8-298c56cd90e2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=48a3fb94-b260-4cd1-83f1-7e68676c61fa"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cfebae7f-7f50-4e34-9503-eb9dded06547"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/23ea14ad-e4ea-43bf-b54c-e1b4a5b5f58f"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4ca4260f-369d-43a4-b89e-9770b0a4ef8b"], "isController": false}, {"data": [0.3409090909090909, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7e659aeb-19a3-47b7-aebc-7056d544a4b2"], "isController": false}, {"data": [0.9523809523809523, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f6a866ca-c23d-42e8-b6f8-298c56cd90e2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.49137931034482757, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3409090909090909, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7a85cafc-8518-49c4-b82d-b507275e1aba"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.40476190476190477, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.453125, 500, 1500, "addBook"], "isController": true}, {"data": [0.9913793103448276, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.8017241379310345, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.978494623655914, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/cfebae7f-7f50-4e34-9503-eb9dded06547"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/eb1b3b7c-252e-4937-8cbb-b0d3ff4b15e7"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/975d305e-d39d-40ae-bd97-74e944d57f0b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6b8c16d8-08fa-4f7b-bece-ce020b711eb2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d0c4da35-c384-42bd-83ef-c7672bcc0dd2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f6e6ff23-73ab-439d-8629-b3e12b201ced"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dda7f731-a067-40d4-8429-04f6a0ed90e2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7e659aeb-19a3-47b7-aebc-7056d544a4b2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4ca4260f-369d-43a4-b89e-9770b0a4ef8b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9523809523809523, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9523809523809523, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1365, 14, 1.0256410256410255, 273.8952380952382, 81, 2461, 94.0, 671.8000000000002, 811.4000000000001, 1265.0399999999995, 5.3581732750803726, 745.4845690620449, 3.921928606266511], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1245.2758620689658, 991, 1879, 1217.0, 1445.1, 1496.7999999999995, 1879.0, 0.2581966300888108, 310.69652314448996, 1.26955081298551], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/48a3fb94-b260-4cd1-83f1-7e68676c61fa", 3, 0, 0.0, 333.6666666666667, 250, 500, 251.0, 500.0, 500.0, 500.0, 0.02331455216631047, 0.02338285651836021, 0.014951063726442587], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=23ea14ad-e4ea-43bf-b54c-e1b4a5b5f58f", 1, 0, 0.0, 582.0, 582, 582, 582.0, 582.0, 582.0, 582.0, 1.7182130584192439, 0.31041935137457044, 1.1846273625429553], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dda7f731-a067-40d4-8429-04f6a0ed90e2", 1, 0, 0.0, 511.0, 511, 511, 511.0, 511.0, 511.0, 511.0, 1.9569471624266144, 0.35355002446183953, 1.349223336594912], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7688cc47-4999-4b52-8e88-f6de4a52354d", 1, 0, 0.0, 192.0, 192, 192, 192.0, 192.0, 192.0, 192.0, 5.208333333333333, 1.6632080078125, 3.1077067057291665], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7a85cafc-8518-49c4-b82d-b507275e1aba", 1, 0, 0.0, 2461.0, 2461, 2461, 2461.0, 2461.0, 2461.0, 2461.0, 0.4063388866314506, 0.07341083401056482, 0.2801516151970744], "isController": false}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 556.6923076923077, 89, 941, 478.0, 919.0, 941.0, 941.0, 0.07257339682575129, 0.01374925682050366, 0.04906009600623015], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 556.6923076923077, 89, 941, 478.0, 919.0, 941.0, 941.0, 0.07248477819657871, 0.013732467744273702, 0.04900018922708923], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 112.11111111111113, 81, 254, 85.0, 247.70000000000002, 254.0, 254.0, 0.14175907258064518, 0.037931626842867945, 0.08084697108114919], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 95.1111111111111, 82, 255, 86.0, 105.60000000000024, 255.0, 255.0, 0.14176353841791892, 0.10535356712503545, 0.07115865111993196], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 130.55555555555551, 82, 253, 85.0, 252.1, 253.0, 253.0, 0.14176688798053066, 0.03821060652600241, 0.08348186860572267], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 113.83333333333333, 83, 276, 85.5, 253.50000000000003, 276.0, 276.0, 0.14176353841791892, 0.03820970371420471, 0.08334145520272186], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 232.85714285714286, 86, 427, 214.0, 356.0, 427.0, 427.0, 0.07612212163227579, 0.18294584114944404, 0.04920645236930104], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 97.13333333333334, 83, 256, 86.0, 156.40000000000006, 256.0, 256.0, 0.07427360415139932, 0.05519747339767078, 0.03728186770880786], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 96.13333333333333, 82, 246, 86.0, 151.80000000000007, 246.0, 246.0, 0.07427286861624695, 0.027310752730765803, 0.04194289468602383], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 519.0, 402, 608, 579.0, 608.0, 608.0, 608.0, 0.08576182226719953, 25.216823307061627, 0.04891103926176223], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 627.8, 566, 729, 601.0, 729.0, 729.0, 729.0, 0.08552125203112974, 76.95217290793637, 0.04869032220131703], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 216.4, 85, 253, 247.0, 253.0, 253.0, 253.0, 0.08598304414369487, 0.15214968358239755, 0.047609751981909164], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 87.13333333333333, 84, 93, 86.0, 91.2, 93.0, 93.0, 0.17356089094590685, 0.12898421680647962, 0.08711943158808215], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 108.19999999999999, 82, 262, 85.0, 257.2, 262.0, 262.0, 0.17356089094590685, 0.046441097772635234, 0.09898394561758751], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 107.66666666666666, 83, 253, 86.0, 248.8, 253.0, 253.0, 0.17322616407982264, 0.04668986453713969, 0.10183803786723947], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/77124a5d-78d9-4e64-bca1-616cad53da65", 2, 0, 0.0, 248.0, 200, 296, 248.0, 296.0, 296.0, 296.0, 0.02867712425797941, 0.032625829844283215, 0.01782518514668349], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 152.26666666666668, 82, 260, 86.0, 257.0, 260.0, 260.0, 0.17322616407982264, 0.04668986453713969, 0.10200720404309867], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 85.6, 81, 89, 87.0, 89.0, 89.0, 89.0, 0.08622919720617402, 0.06408244050185392, 0.04841971522807623], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fb17313e-6af0-43d6-ba7e-e821528d1eca", 1, 0, 0.0, 279.0, 279, 279, 279.0, 279.0, 279.0, 279.0, 3.5842293906810037, 1.144573252688172, 2.1386368727598564], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 411.78947368421046, 83, 772, 574.0, 764.0, 772.0, 772.0, 0.08826289335055233, 41.810798544010666, 0.04789677364284188], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 129.93333333333334, 83, 588, 86.0, 381.60000000000014, 588.0, 588.0, 0.0742739719244386, 4.474141245883984, 0.04323944381174024], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 349.5263157894737, 84, 686, 420.0, 623.0, 686.0, 686.0, 0.08826412342111742, 13.670523092681975, 0.04798363658640825], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 129.13333333333333, 83, 580, 85.0, 383.8000000000001, 580.0, 580.0, 0.07427433970112006, 1.4746261060687087, 0.04331219145201382], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 771.3076923076923, 88, 2461, 582.0, 2102.5999999999995, 2461.0, 2461.0, 0.07256569986826535, 0.013747798607854958, 0.049632714640967246], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 253.0, 171, 348, 184.0, 347.4, 348.0, 348.0, 0.1730522964039733, 0.26819726014951717, 0.38919867052573287], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f6e6ff23-73ab-439d-8629-b3e12b201ced", 1, 0, 0.0, 460.0, 460, 460, 460.0, 460.0, 460.0, 460.0, 2.1739130434782608, 0.39274796195652173, 1.4988111413043477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 90.36842105263159, 83, 137, 88.0, 92.0, 137.0, 137.0, 0.08826084330913128, 0.06559228687328995, 0.04430280611415379], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 500.9523809523811, 147, 1130, 456.0, 924.0000000000002, 1114.4999999999998, 1130.0, 0.08945877441479053, 0.05495075108096019, 0.04044864507231251], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 157.5263157894737, 82, 272, 91.0, 256.0, 272.0, 272.0, 0.08819488284006091, 0.09331722132737941, 0.04640022721786921], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=eb1b3b7c-252e-4937-8cbb-b0d3ff4b15e7", 1, 0, 0.0, 1069.0, 1069, 1069, 1069.0, 1069.0, 1069.0, 1069.0, 0.9354536950420954, 0.16900286482694107, 0.6449514733395697], "isController": false}, {"data": ["login", 21, 0, 0.0, 2073.4285714285716, 1240, 2953, 2038.0, 2818.8, 2941.3999999999996, 2953.0, 0.09124285807390672, 26.115514374823487, 0.17368984352936065], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 93.66666666666667, 84, 129, 89.0, 127.2, 129.0, 129.0, 0.07462760823490781, 0.06041629611986189, 0.026527782614752388], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d0c4da35-c384-42bd-83ef-c7672bcc0dd2", 1, 0, 0.0, 182.0, 182, 182, 182.0, 182.0, 182.0, 182.0, 5.4945054945054945, 0.9926596840659341, 3.7882039835164836], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=975d305e-d39d-40ae-bd97-74e944d57f0b", 1, 0, 0.0, 471.0, 471, 471, 471.0, 471.0, 471.0, 471.0, 2.1231422505307855, 0.3835755042462845, 1.463807059447983], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f6a866ca-c23d-42e8-b6f8-298c56cd90e2", 1, 0, 0.0, 1565.0, 1565, 1565, 1565.0, 1565.0, 1565.0, 1565.0, 0.6389776357827476, 0.11544029552715655, 0.4405451277955272], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 531.7368421052631, 171, 860, 660.0, 857.0, 860.0, 860.0, 0.0881572353890982, 55.57350830852945, 0.18639618586561124], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=48a3fb94-b260-4cd1-83f1-7e68676c61fa", 1, 0, 0.0, 463.0, 463, 463, 463.0, 463.0, 463.0, 463.0, 2.1598272138228944, 0.3902031587473002, 1.4890996220302375], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cfebae7f-7f50-4e34-9503-eb9dded06547", 1, 0, 0.0, 810.0, 810, 810, 810.0, 810.0, 810.0, 810.0, 1.2345679012345678, 0.22304205246913578, 0.8511766975308641], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/23ea14ad-e4ea-43bf-b54c-e1b4a5b5f58f", 3, 0, 0.0, 300.6666666666667, 183, 434, 285.0, 434.0, 434.0, 434.0, 0.023007017140227768, 0.027193515376356454, 0.014753848882242416], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 266.0555555555556, 169, 531, 255.0, 360.0000000000003, 531.0, 531.0, 0.14166089529685827, 0.21954671956651767, 0.3185986736998678], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, 28.571428571428573, 535.4285714285714, 86, 816, 668.0, 816.0, 816.0, 816.0, 0.11955185134581227, 102.17026638714306, 0.21518666100218609], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4ca4260f-369d-43a4-b89e-9770b0a4ef8b", 3, 0, 0.0, 288.3333333333333, 185, 465, 215.0, 465.0, 465.0, 465.0, 0.016565524933875947, 0.0228369134423713, 0.010623074257726437], "isController": false}, {"data": ["register", 22, 6, 27.272727272727273, 810.1363636363639, 191, 1860, 714.0, 1456.1999999999998, 1805.999999999999, 1860.0, 0.0900344177024035, 0.028327590228810196, 0.04062099704932658], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 88.88888888888889, 86, 95, 88.0, 94.1, 95.0, 95.0, 0.08401125750850615, 0.06522358371021716, 0.02986337669247679], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 240.0, 172, 845, 174.0, 542.0000000000002, 845.0, 845.0, 0.07424088693112921, 6.028582354797199, 0.16570314626692076], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7e659aeb-19a3-47b7-aebc-7056d544a4b2", 1, 0, 0.0, 611.0, 611, 611, 611.0, 611.0, 611.0, 611.0, 1.6366612111292964, 0.2956858633387889, 1.1284011865793782], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 21, 0, 0.0, 338.6666666666667, 171, 846, 340.0, 628.4000000000001, 827.5999999999997, 846.0, 0.1152946602101657, 13.298094901574046, 0.2564909435358127], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6a866ca-c23d-42e8-b6f8-298c56cd90e2", 3, 0, 0.0, 333.0, 184, 615, 200.0, 615.0, 615.0, 615.0, 0.025561718769970092, 0.02563660661792899, 0.016392117831002955], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 84.99999999999999, 83, 86, 85.5, 86.0, 86.0, 86.0, 0.0519645861345493, 0.03861821293788283, 0.026083786399568695], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 149.625, 84, 271, 85.0, 271.0, 271.0, 271.0, 0.05196526122287251, 0.023660940473793267, 0.02909090429298014], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 166.75, 83, 729, 87.0, 729.0, 729.0, 729.0, 0.051963911063766216, 5.856907475414575, 0.029990890076841633], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 166.25, 82, 566, 84.0, 566.0, 566.0, 566.0, 0.05196559877361187, 1.9222069911593525, 0.03004261179099436], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 88.0, 88, 88, 88.0, 88.0, 88.0, 88.0, 11.363636363636363, 3.3513849431818183, 7.0245916193181825], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 795.7068965517243, 652, 1513, 692.5, 1091.3, 1130.6499999999996, 1513.0, 0.25131071536895017, 300.65498532215435, 0.4962404946054855], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 6, 27.272727272727273, 810.1363636363639, 191, 1860, 714.0, 1456.1999999999998, 1805.999999999999, 1860.0, 0.0897354842656986, 0.028233536597801482, 0.040486126690188244], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 127.00000000000001, 82, 260, 85.5, 260.0, 260.0, 260.0, 0.04269125683060109, 0.01150662781762295, 0.02513948034067623], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 127.125, 84, 255, 87.0, 255.0, 255.0, 255.0, 0.04265392736036171, 0.01149656635884749, 0.02507584401458764], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7a85cafc-8518-49c4-b82d-b507275e1aba", 3, 0, 0.0, 298.0, 179, 431, 284.0, 431.0, 431.0, 431.0, 0.018123712461260565, 0.024985000740051593, 0.011622302587462016], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 174.33333333333334, 81, 755, 85.5, 753.2, 755.0, 755.0, 0.08052070053009461, 8.069587848643451, 0.04656850410431904], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 155.44444444444446, 83, 668, 85.5, 609.5000000000001, 668.0, 668.0, 0.08052214135214568, 2.6499787790606644, 0.046647972295909924], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 104.0, 83, 251, 86.0, 246.5, 251.0, 251.0, 0.08052070053009461, 0.05984009092129102, 0.04041761725827015], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 104.0, 82, 245, 84.0, 245.0, 245.0, 245.0, 0.04269034557834746, 0.011423002625456254, 0.024346837712651285], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 94.38888888888889, 82, 263, 84.0, 105.50000000000026, 263.0, 263.0, 0.08052142093467475, 0.0349834819251777, 0.0451709794088833], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 126.625, 82, 254, 86.0, 254.0, 254.0, 254.0, 0.04269057338776382, 0.03172609994930494, 0.021428666720029882], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 133.0, 85, 278, 89.0, 278.0, 278.0, 278.0, 0.043194211975595274, 0.033998569191728306, 0.015354192538199881], "isController": false}, {"data": ["deleteAccount", 12, 1, 8.333333333333334, 472.25, 86, 707, 463.0, 679.4000000000001, 707.0, 707.0, 0.07742385041712099, 0.014548475798594756, 0.05269333179023298], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1176.6666666666667, 765, 2065, 1073.0, 1939.2, 2053.2, 2065.0, 0.08920114007552364, 0.04616855882815188, 0.04102904001520667], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 276.375, 171, 515, 174.5, 515.0, 515.0, 515.0, 0.042634605443373254, 0.06607531136585289, 0.09588622689071152], "isController": false}, {"data": ["addBook", 64, 4, 6.25, 825.3906250000003, 432, 1526, 720.5, 1354.5, 1465.25, 1526.0, 0.2915026963999417, 88.29578688220786, 1.0614477151198805], "isController": true}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 147.77586206896558, 83, 593, 89.0, 343.0, 344.54999999999995, 593.0, 0.2519548218940052, 0.18724376900521286, 0.12179456722415291], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 493.5000000000001, 404, 696, 436.5, 628.7, 667.35, 696.0, 0.25216843112106263, 74.14589152953197, 0.1268229902610813], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 116.22413793103448, 82, 260, 88.0, 252.2, 255.05, 260.0, 0.2525428451999443, 0.4468824565452139, 0.12281868838825415], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 642.2586206896553, 564, 926, 595.0, 760.9, 847.8999999999999, 926.0, 0.2519975147831301, 226.7478067662419, 0.12649094003762584], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 21, 0, 0.0, 97.04761904761905, 85, 249, 89.0, 97.0, 233.79999999999978, 249.0, 0.11733285655220195, 0.08765589381097118, 0.04170816385254053], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 186, 4, 2.150537634408602, 147.1290322580645, 83, 471, 90.0, 274.0, 339.45000000000005, 445.76999999999987, 0.749377533178086, 1.5661606437797637, 0.3627908874080401], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 88.25, 85, 92, 88.5, 92.0, 92.0, 92.0, 0.05615256652324366, 0.04348533716106662, 0.019960482631309267], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 102.11111111111109, 84, 266, 89.0, 159.80000000000018, 266.0, 266.0, 0.14116650589370164, 0.11455992812272076, 0.05018028139190175], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cfebae7f-7f50-4e34-9503-eb9dded06547", 3, 0, 0.0, 764.3333333333334, 427, 1263, 603.0, 1263.0, 1263.0, 1263.0, 0.019448190021781973, 0.026810899981200082, 0.012471658314749508], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 317.875, 167, 812, 256.0, 812.0, 812.0, 812.0, 0.05193456245131135, 7.836901383163465, 0.1151410550830953], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/eb1b3b7c-252e-4937-8cbb-b0d3ff4b15e7", 3, 0, 0.0, 358.0, 182, 707, 185.0, 707.0, 707.0, 707.0, 0.042995342171264786, 0.0281457139018273, 0.02757188283769258], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 289.77777777777777, 169, 1007, 174.0, 854.0000000000002, 1007.0, 1007.0, 0.08048901548519226, 10.810087006389933, 0.17873347459900818], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/975d305e-d39d-40ae-bd97-74e944d57f0b", 2, 0, 0.0, 320.5, 213, 428, 320.5, 428.0, 428.0, 428.0, 0.03608089336291966, 0.031887898919377246, 0.022427234985838252], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6b8c16d8-08fa-4f7b-bece-ce020b711eb2", 1, 0, 0.0, 214.0, 214, 214, 214.0, 214.0, 214.0, 214.0, 4.672897196261682, 1.4922240070093458, 2.788222838785047], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d0c4da35-c384-42bd-83ef-c7672bcc0dd2", 3, 0, 0.0, 359.0, 259, 509, 309.0, 509.0, 509.0, 509.0, 0.07908889591901297, 0.035785665796688806, 0.05071781411473162], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 89.26666666666667, 84, 97, 89.0, 94.6, 97.0, 97.0, 0.16634691093786388, 0.1379184837756313, 0.0591311284974438], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f6e6ff23-73ab-439d-8629-b3e12b201ced", 3, 0, 0.0, 271.0, 178, 439, 196.0, 439.0, 439.0, 439.0, 0.033967006714144994, 0.02831689589678559, 0.021782227612911993], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 114.4736842105263, 84, 256, 88.0, 255.0, 256.0, 256.0, 0.08520599670835781, 0.06615114002260201, 0.030288069142424066], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dda7f731-a067-40d4-8429-04f6a0ed90e2", 3, 0, 0.0, 309.0, 183, 461, 283.0, 461.0, 461.0, 461.0, 0.017221880973839962, 0.02374175323053784, 0.01104397966095857], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7e659aeb-19a3-47b7-aebc-7056d544a4b2", 3, 0, 0.0, 274.6666666666667, 193, 417, 214.0, 417.0, 417.0, 417.0, 0.022342374547566917, 0.026407930332752433, 0.014327629511297794], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4ca4260f-369d-43a4-b89e-9770b0a4ef8b", 1, 0, 0.0, 754.0, 754, 754, 754.0, 754.0, 754.0, 754.0, 1.3262599469496021, 0.2396075099469496, 0.9143940649867374], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 21, 0, 0.0, 101.76190476190476, 82, 253, 86.0, 216.80000000000013, 252.39999999999998, 253.0, 0.11566105802329744, 0.08595514175364195, 0.05805642951560047], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 21, 0, 0.0, 159.33333333333337, 82, 278, 87.0, 262.4, 276.5, 278.0, 0.11555922410235246, 0.047451076489200716, 0.06498056816618517], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 21, 0, 0.0, 225.61904761904762, 82, 585, 247.0, 528.4000000000002, 584.1, 585.0, 0.11535229139087398, 9.913291381947916, 0.0668704271055913], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 21, 0, 0.0, 179.28571428571428, 82, 592, 87.0, 504.4000000000002, 589.5, 592.0, 0.11535799430900562, 3.258520011865394, 0.06698638741334417], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 42.857142857142854, 0.43956043956043955], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 7.142857142857143, 0.07326007326007326], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 7.142857142857143, 0.07326007326007326], "isController": false}, {"data": ["401/Unauthorized", 6, 42.857142857142854, 0.43956043956043955], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1365, 14, "406/Not Acceptable", 6, "401/Unauthorized", 6, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 186, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
