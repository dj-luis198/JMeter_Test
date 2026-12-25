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

    var data = {"OkPercent": 98.97476340694006, "KoPercent": 1.025236593059937};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7705084745762711, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/c60ef4a8-fa1e-42b8-ab42-b7878d58680a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=78f4fe7c-4469-4f43-8b0c-410314f55237"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6538461538461539, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8461538461538461, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/d9e726ec-e716-4e6f-b69d-9a667a985158"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ee4d36fb-24c4-44bf-b098-0709853b4ba1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/583b7b58-c4f2-4994-acb3-179045ac3199"], "isController": false}, {"data": [0.8076923076923077, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.631578947368421, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.02631578947368421, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/50ed2e95-4e39-4044-a5eb-fa5f187a86ff"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a92061ca-9370-4440-9a63-aff6631efa74"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9f4355a6-40e5-412c-be46-b1f5d1149b70"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/858ed2c8-2264-4364-926a-39add4831635"], "isController": false}, {"data": [0.5666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=956396cb-05a5-4526-a24a-90da012fac3e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2ab75f5f-50be-4f1e-88cc-3edac197d8de"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a8b34493-575b-4be0-b46d-82a74cf30620"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4f6775ec-064d-4cb3-b007-3c582f9241e8"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "register"], "isController": true}, {"data": [0.8214285714285714, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.59375, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.3425925925925926, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c60ef4a8-fa1e-42b8-ab42-b7878d58680a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.7307692307692307, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.39473684210526316, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=583b7b58-c4f2-4994-acb3-179045ac3199"], "isController": false}, {"data": [0.3559322033898305, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ee4d36fb-24c4-44bf-b098-0709853b4ba1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d9e726ec-e716-4e6f-b69d-9a667a985158"], "isController": false}, {"data": [0.9074074074074074, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9814814814814815, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1bf082a1-9ff5-4cea-8267-0b0c72b9a338"], "isController": false}, {"data": [0.4722222222222222, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9767441860465116, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/956396cb-05a5-4526-a24a-90da012fac3e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a8b34493-575b-4be0-b46d-82a74cf30620"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2ab75f5f-50be-4f1e-88cc-3edac197d8de"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a92061ca-9370-4440-9a63-aff6631efa74"], "isController": false}, {"data": [0.8529411764705882, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d9db796b-903f-4eb1-8a7c-db7191f92a36"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4f6775ec-064d-4cb3-b007-3c582f9241e8"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=858ed2c8-2264-4364-926a-39add4831635"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9f4355a6-40e5-412c-be46-b1f5d1149b70"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/78f4fe7c-4469-4f43-8b0c-410314f55237"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1268, 13, 1.025236593059937, 429.0733438485804, 139, 3906, 148.0, 1123.1000000000001, 1330.1999999999998, 1836.269999999999, 5.078175060874023, 702.8002809228522, 3.712440108421841], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 54, 0, 0.0, 2088.4814814814818, 1686, 2706, 1989.5, 2537.0, 2556.75, 2706.0, 0.2420645415790677, 291.28509778258797, 1.190229459815045], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/c60ef4a8-fa1e-42b8-ab42-b7878d58680a", 3, 0, 0.0, 457.3333333333333, 285, 562, 525.0, 562.0, 562.0, 562.0, 0.07550588945937783, 0.0341644486811638, 0.04842011791503071], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=78f4fe7c-4469-4f43-8b0c-410314f55237", 1, 0, 0.0, 461.0, 461, 461, 461.0, 461.0, 461.0, 461.0, 2.1691973969631237, 0.3918960140997831, 1.495559924078091], "isController": false}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 637.9230769230769, 143, 1196, 515.0, 1145.6, 1196.0, 1196.0, 0.07127779148504537, 0.013503800339940237, 0.048184258231214194], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 637.9230769230769, 143, 1196, 515.0, 1145.6, 1196.0, 1196.0, 0.07161311291184426, 0.013567328032126744, 0.048410937732398324], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 204.00000000000003, 140, 420, 142.0, 420.0, 420.0, 420.0, 0.10348455493017666, 0.02769020317467618, 0.05901853523361639], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 142.83333333333331, 141, 145, 143.0, 144.1, 145.0, 145.0, 0.10348395998620215, 0.07690556010693343, 0.05194409710244912], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 192.94444444444446, 140, 498, 141.5, 428.7000000000001, 498.0, 498.0, 0.10348455493017666, 0.02789232144602418, 0.060938658811422394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 188.66666666666669, 140, 424, 142.0, 420.4, 424.0, 424.0, 0.10348395998620215, 0.027892161090031047, 0.06083724991376337], "isController": false}, {"data": ["goToProfile", 13, 1, 7.6923076923076925, 365.7692307692307, 140, 1602, 245.0, 1117.5999999999995, 1602.0, 1602.0, 0.07142621671813017, 0.17337168829599023, 0.046170567522499255], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 14, 0, 0.0, 202.42857142857142, 140, 426, 143.0, 425.5, 426.0, 426.0, 0.12777336655440866, 0.09495657416787595, 0.06413624063375589], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 14, 0, 0.0, 222.42857142857142, 141, 426, 142.0, 425.5, 426.0, 426.0, 0.12777220041982296, 0.047896749794651826, 0.0721035924523136], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 4, 0, 0.0, 941.5, 696, 1119, 975.5, 1119.0, 1119.0, 1119.0, 0.12609545425887395, 37.07625031523863, 0.07191381375701406], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 4, 0, 0.0, 1292.5, 1255, 1382, 1266.5, 1382.0, 1382.0, 1382.0, 0.12391189864006691, 111.49614421021654, 0.07054749697964748], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 4, 0, 0.0, 281.25, 139, 425, 280.5, 425.0, 425.0, 425.0, 0.12717792191275595, 0.2250453071346814, 0.07041980637161388], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 13, 0, 0.0, 163.38461538461542, 141, 418, 142.0, 308.39999999999986, 418.0, 418.0, 0.0793045600122007, 0.05893629899344212, 0.03980717172487418], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 13, 0, 0.0, 163.53846153846152, 140, 423, 142.0, 311.39999999999986, 423.0, 423.0, 0.0793045600122007, 0.030382606374866554, 0.04471604773524478], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 13, 0, 0.0, 281.61538461538464, 141, 1402, 143.0, 1008.7999999999996, 1402.0, 1402.0, 0.0793040762295182, 5.508803562659371, 0.04609787724339031], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d9e726ec-e716-4e6f-b69d-9a667a985158", 3, 0, 0.0, 850.6666666666666, 262, 1935, 355.0, 1935.0, 1935.0, 1935.0, 0.019069897531083933, 0.022539973286251874, 0.012229068403722444], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 13, 0, 0.0, 227.84615384615384, 139, 695, 142.0, 586.5999999999999, 695.0, 695.0, 0.0793040762295182, 1.813425436629943, 0.0461753226303332], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 4, 0, 0.0, 209.25, 139, 416, 141.0, 416.0, 416.0, 416.0, 0.12721837033267605, 0.094544120921061, 0.07143609662235227], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ee4d36fb-24c4-44bf-b098-0709853b4ba1", 1, 0, 0.0, 816.0, 816, 816, 816.0, 816.0, 816.0, 816.0, 1.2254901960784315, 0.22140203737745098, 0.8449180453431373], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 15, 0, 0.0, 868.9333333333333, 140, 1414, 1123.0, 1328.2, 1414.0, 1414.0, 0.08723415391594118, 52.336800800082585, 0.046286351198888055], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 14, 0, 0.0, 221.57142857142856, 140, 977, 142.0, 699.5, 977.0, 977.0, 0.1277710343065227, 8.24402135658614, 0.07433108441102117], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 15, 0, 0.0, 749.0, 141, 1139, 971.0, 1133.0, 1139.0, 1139.0, 0.08723364659905089, 17.107563084465433, 0.046371271125081416], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 14, 0, 0.0, 241.28571428571425, 139, 978, 142.0, 701.0, 978.0, 978.0, 0.12777336655440866, 2.715522724265075, 0.0744572198797105], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 476.23076923076917, 144, 816, 465.0, 780.4, 816.0, 816.0, 0.07184503578435436, 0.01361126654508276, 0.04913980249523336], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/583b7b58-c4f2-4994-acb3-179045ac3199", 3, 0, 0.0, 772.3333333333334, 243, 1602, 472.0, 1602.0, 1602.0, 1602.0, 0.02038140400698403, 0.02444839640811723, 0.013070106085207856], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 13, 0, 0.0, 468.23076923076917, 283, 1821, 287.0, 1318.9999999999995, 1821.0, 1821.0, 0.07923543896433187, 7.40513270412268, 0.17664288778128578], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 19, 0, 0.0, 701.3684210526317, 263, 1577, 625.0, 1225.0, 1577.0, 1577.0, 0.08964885957213901, 0.055067512373901804, 0.04053459177919958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 15, 0, 0.0, 161.9333333333333, 141, 424, 143.0, 257.2000000000001, 424.0, 424.0, 0.0872326319829722, 0.06482815716703304, 0.04378669222582784], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 15, 0, 0.0, 273.59999999999997, 141, 432, 145.0, 427.8, 432.0, 432.0, 0.08723313928806128, 0.11068840395340587, 0.044866002628625265], "isController": false}, {"data": ["login", 19, 0, 0.0, 2698.631578947369, 1450, 4581, 2545.0, 3952.0, 4581.0, 4581.0, 0.08743954016006039, 22.143766927029404, 0.16245256261131283], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 14, 0, 0.0, 164.71428571428572, 142, 427, 145.0, 286.5, 427.0, 427.0, 0.12511394305528248, 0.10128853397737225, 0.04447409694543245], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/50ed2e95-4e39-4044-a5eb-fa5f187a86ff", 1, 0, 0.0, 253.0, 253, 253, 253.0, 253.0, 253.0, 253.0, 3.952569169960474, 1.2621973814229248, 2.3584177371541504], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a92061ca-9370-4440-9a63-aff6631efa74", 3, 0, 0.0, 325.0, 244, 454, 277.0, 454.0, 454.0, 454.0, 0.019292480434209426, 0.02659624174442608, 0.012371805486781436], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9f4355a6-40e5-412c-be46-b1f5d1149b70", 3, 0, 0.0, 320.6666666666667, 245, 453, 264.0, 453.0, 453.0, 453.0, 0.021634251346732147, 0.025570952682286593, 0.013873527068054142], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/858ed2c8-2264-4364-926a-39add4831635", 3, 0, 0.0, 329.6666666666667, 235, 513, 241.0, 513.0, 513.0, 513.0, 0.03507951356407858, 0.02924434708255379, 0.022495651601964452], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 15, 0, 0.0, 1062.1333333333332, 285, 1561, 1284.0, 1472.8, 1561.0, 1561.0, 0.08716014805603815, 69.56091963216964, 0.18115805512298297], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=956396cb-05a5-4526-a24a-90da012fac3e", 1, 0, 0.0, 250.0, 250, 250, 250.0, 250.0, 250.0, 250.0, 4.0, 0.72265625, 2.7578125], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2ab75f5f-50be-4f1e-88cc-3edac197d8de", 3, 0, 0.0, 402.3333333333333, 236, 489, 482.0, 489.0, 489.0, 489.0, 0.02525613934653949, 0.025330131942281304, 0.016196157067930594], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 429.72222222222223, 284, 642, 427.5, 576.3000000000001, 642.0, 642.0, 0.10339895337281642, 0.16024818261978482, 0.23254666954843378], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, 33.333333333333336, 1048.8333333333335, 140, 1799, 1400.5, 1799.0, 1799.0, 1799.0, 0.16439707373208756, 131.13203225607583, 0.28344046257226624], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a8b34493-575b-4be0-b46d-82a74cf30620", 1, 0, 0.0, 463.0, 463, 463, 463.0, 463.0, 463.0, 463.0, 2.1598272138228944, 0.3902031587473002, 1.4890996220302375], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4f6775ec-064d-4cb3-b007-3c582f9241e8", 3, 0, 0.0, 438.0, 391, 465, 458.0, 465.0, 465.0, 465.0, 0.021213256871327454, 0.02507335146477539, 0.013603553397303089], "isController": false}, {"data": ["register", 23, 7, 30.434782608695652, 958.173913043478, 176, 3629, 885.0, 1378.2000000000003, 3191.3999999999937, 3629.0, 0.09240881660465902, 0.028971921781963405, 0.04169225905405514], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 14, 0, 0.0, 486.0, 282, 1403, 288.5, 1126.5, 1403.0, 1403.0, 0.12760566204551876, 11.087976057417992, 0.2846560457739739], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 177.7058823529412, 142, 426, 145.0, 422.8, 426.0, 426.0, 0.11675102500532247, 0.09064166492112438, 0.04150134091986072], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 606.4375000000001, 284, 1680, 566.0, 1098.3000000000006, 1680.0, 1680.0, 0.11126023072590348, 8.480774416839932, 0.2484476807457217], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 13, 0, 0.0, 164.0, 140, 420, 142.0, 310.39999999999986, 420.0, 420.0, 0.060617364543504616, 0.045048646892194344, 0.03042707556187634], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 13, 0, 0.0, 162.6153846153846, 140, 417, 141.0, 307.39999999999986, 417.0, 417.0, 0.06054058081701842, 0.02319388237430844, 0.034135937470893954], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 13, 0, 0.0, 238.15384615384616, 139, 1107, 143.0, 832.9999999999998, 1107.0, 1107.0, 0.060346668399699196, 4.19194015844482, 0.035078314308659285], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 13, 0, 0.0, 227.30769230769232, 140, 969, 141.0, 751.7999999999997, 969.0, 969.0, 0.06038535144274539, 1.3808159367393769, 0.03515977005954925], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 144.0, 144, 144, 144.0, 144.0, 144.0, 144.0, 6.944444444444444, 2.048068576388889, 4.292805989583334], "isController": false}, {"data": ["https://demoqa.com/books", 54, 0, 0.0, 1388.0000000000005, 1110, 2119, 1245.5, 1960.0, 1979.5, 2119.0, 0.23654331370899914, 282.9880389573696, 0.46708064484335576], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, 30.434782608695652, 958.173913043478, 176, 3629, 885.0, 1378.2000000000003, 3191.3999999999937, 3629.0, 0.0921120082019736, 0.028878866701909523, 0.04155834745049981], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 141.00000000000003, 140, 143, 140.0, 143.0, 143.0, 143.0, 0.08336906293173264, 0.022470567743318567, 0.04909330561311991], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c60ef4a8-fa1e-42b8-ab42-b7878d58680a", 1, 0, 0.0, 255.0, 255, 255, 255.0, 255.0, 255.0, 255.0, 3.9215686274509802, 0.7084865196078431, 2.703737745098039], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 141.85714285714286, 139, 143, 142.0, 143.0, 143.0, 143.0, 0.08336707715027512, 0.02247003251316009, 0.049010723090298455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 224.29411764705884, 139, 981, 142.0, 532.9999999999995, 981.0, 981.0, 0.11171201955617471, 5.941201744103906, 0.06510972830979715], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 240.3529411764706, 139, 975, 143.0, 530.9999999999995, 975.0, 975.0, 0.11171642428583634, 1.9605950090687452, 0.06522139361310632], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 143.1764705882353, 141, 147, 143.0, 147.0, 147.0, 147.0, 0.11233059555038688, 0.08348006173226993, 0.05638469346962779], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 180.85714285714286, 140, 419, 141.0, 419.0, 419.0, 419.0, 0.08336906293173264, 0.022307737542280024, 0.047546418703253775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 175.11764705882354, 140, 424, 141.0, 420.8, 424.0, 424.0, 0.11212536935415787, 0.039908593090439, 0.06339257152939003], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 142.42857142857142, 142, 143, 142.0, 143.0, 143.0, 143.0, 0.08336807002917881, 0.06195615360566903, 0.04184686327636515], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 573.1538461538462, 142, 1935, 472.0, 1386.5999999999995, 1935.0, 1935.0, 0.07165653369786298, 0.013424834363166337, 0.04876864447886408], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 186.0, 144, 425, 145.0, 425.0, 425.0, 425.0, 0.08059966148142178, 0.06344074917385346, 0.028650660917224145], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 19, 0, 0.0, 1397.8947368421052, 847, 3906, 1328.0, 2017.0, 3906.0, 3906.0, 0.09029002105183122, 0.04673213980221733, 0.04152988272989503], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 324.71428571428567, 284, 562, 285.0, 562.0, 562.0, 562.0, 0.08322632805440623, 0.12898455334213155, 0.1871779624114234], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=583b7b58-c4f2-4994-acb3-179045ac3199", 1, 0, 0.0, 599.0, 599, 599, 599.0, 599.0, 599.0, 599.0, 1.669449081803005, 0.3016094532554257, 1.1510068864774625], "isController": false}, {"data": ["addBook", 59, 2, 3.389830508474576, 1301.627118644068, 713, 2983, 1144.0, 1994.0, 2098.0, 2983.0, 0.2897910066553697, 89.21228802892999, 1.0555576021022128], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/ee4d36fb-24c4-44bf-b098-0709853b4ba1", 3, 0, 0.0, 314.6666666666667, 237, 468, 239.0, 468.0, 468.0, 468.0, 0.02173346083630357, 0.025688214940305428, 0.013937147736822279], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d9e726ec-e716-4e6f-b69d-9a667a985158", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["https://demoqa.com/books-0", 54, 0, 0.0, 252.59259259259267, 141, 574, 143.0, 568.5, 571.25, 574.0, 0.23756313020219263, 0.17654838094127792, 0.11483764594734898], "isController": false}, {"data": ["https://demoqa.com/books-3", 54, 0, 0.0, 828.5185185185185, 692, 1277, 707.5, 1114.0, 1184.0, 1277.0, 0.23745657622795832, 69.82011771140232, 0.119423961677147], "isController": false}, {"data": ["https://demoqa.com/books-1", 54, 0, 0.0, 215.8888888888889, 140, 573, 144.0, 425.5, 461.25, 573.0, 0.23804171019744236, 0.42122224499781796, 0.11576637859211553], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1bf082a1-9ff5-4cea-8267-0b0c72b9a338", 1, 0, 0.0, 235.0, 235, 235, 235.0, 235.0, 235.0, 235.0, 4.25531914893617, 1.3588763297872342, 2.5390625], "isController": false}, {"data": ["https://demoqa.com/books-2", 54, 0, 0.0, 1128.222222222222, 966, 1538, 993.0, 1403.0, 1532.25, 1538.0, 0.23716352424997034, 213.4001560091308, 0.1190449721332859], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 145.6875, 141, 153, 145.0, 152.3, 153.0, 153.0, 0.10396631491396786, 0.07767014737225139, 0.03695677600457452], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 2, 1.1627906976744187, 209.11627906976736, 141, 1015, 146.0, 332.80000000000007, 429.7, 938.350000000001, 0.7183427998663549, 1.4800525771069997, 0.34800031453600067], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 13, 0, 0.0, 165.46153846153845, 141, 427, 144.0, 314.5999999999999, 427.0, 427.0, 0.06164234165030774, 0.04773669621942777, 0.021911926133507828], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/956396cb-05a5-4526-a24a-90da012fac3e", 3, 0, 0.0, 651.0, 267, 1193, 493.0, 1193.0, 1193.0, 1193.0, 0.06892748828232699, 0.031187893461078944, 0.044201546847716204], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 159.27777777777777, 141, 429, 144.0, 173.4000000000004, 429.0, 429.0, 0.10074326139518222, 0.08175551779237933, 0.03581108119906869], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a8b34493-575b-4be0-b46d-82a74cf30620", 3, 0, 0.0, 353.0, 234, 564, 261.0, 564.0, 564.0, 564.0, 0.01797106658280169, 0.024774566073621468, 0.011524414442747178], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 13, 0, 0.0, 404.15384615384613, 282, 1529, 287.0, 1144.9999999999995, 1529.0, 1529.0, 0.06030551702703079, 5.635992709990769, 0.13444161875084082], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2ab75f5f-50be-4f1e-88cc-3edac197d8de", 1, 0, 0.0, 446.0, 446, 446, 446.0, 446.0, 446.0, 446.0, 2.242152466367713, 0.40507637331838564, 1.5458590246636772], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a92061ca-9370-4440-9a63-aff6631efa74", 1, 0, 0.0, 472.0, 472, 472, 472.0, 472.0, 472.0, 472.0, 2.1186440677966103, 0.38276284427966106, 1.4607057733050848], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 401.8235294117647, 282, 1125, 290.0, 679.3999999999996, 1125.0, 1125.0, 0.1116064101469922, 8.016915141379062, 0.2493256941754584], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d9db796b-903f-4eb1-8a7c-db7191f92a36", 1, 0, 0.0, 232.0, 232, 232, 232.0, 232.0, 232.0, 232.0, 4.310344827586206, 1.3764480064655171, 2.571895204741379], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 13, 0, 0.0, 144.6153846153846, 142, 150, 144.0, 148.4, 150.0, 150.0, 0.07981531962965692, 0.06617500621638547, 0.028371851899604606], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 15, 0, 0.0, 145.13333333333335, 139, 157, 145.0, 151.6, 157.0, 157.0, 0.08831945736525396, 0.06856832871618837, 0.031394807110305116], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4f6775ec-064d-4cb3-b007-3c582f9241e8", 1, 0, 0.0, 727.0, 727, 727, 727.0, 727.0, 727.0, 727.0, 1.375515818431912, 0.2485062757909216, 0.9483536795048143], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=858ed2c8-2264-4364-926a-39add4831635", 1, 0, 0.0, 522.0, 522, 522, 522.0, 522.0, 522.0, 522.0, 1.9157088122605364, 0.3460997365900383, 1.3207914272030652], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9f4355a6-40e5-412c-be46-b1f5d1149b70", 1, 0, 0.0, 571.0, 571, 571, 571.0, 571.0, 571.0, 571.0, 1.7513134851138354, 0.3163994089316988, 1.207448555166375], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/78f4fe7c-4469-4f43-8b0c-410314f55237", 3, 0, 0.0, 312.3333333333333, 237, 455, 245.0, 455.0, 455.0, 455.0, 0.020747031445583992, 0.02080781376427223, 0.013304574201757966], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 177.4375, 140, 424, 142.5, 424.0, 424.0, 424.0, 0.1115900182728655, 0.08292969131411194, 0.056012958390871934], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 264.75, 139, 434, 143.5, 427.0, 434.0, 434.0, 0.11137485295038946, 0.04025646235181924, 0.06293386160978429], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 333.99999999999994, 141, 1256, 280.0, 675.7000000000006, 1256.0, 1256.0, 0.11159079654905461, 6.30379706211074, 0.06500381849756941], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 321.56249999999994, 139, 974, 143.0, 736.0000000000002, 974.0, 974.0, 0.11137175194726547, 2.0748290922158104, 0.06498498221532335], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 53.84615384615385, 0.5520504731861199], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 7.6923076923076925, 0.07886435331230283], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 7.6923076923076925, 0.07886435331230283], "isController": false}, {"data": ["401/Unauthorized", 4, 30.76923076923077, 0.31545741324921134], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1268, 13, "406/Not Acceptable", 7, "401/Unauthorized", 4, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
