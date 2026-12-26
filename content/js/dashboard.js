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

    var data = {"OkPercent": 94.0548780487805, "KoPercent": 5.945121951219512};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7406679764243614, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.14545454545454545, 500, 1500, "see books"], "isController": true}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/04138083-0e4b-4c91-969b-830c11b671b7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2050bbb7-8cc1-498c-8575-699b30782ed9"], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/cc074bd7-71ca-4a6d-9499-2c5830e3982a"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.2391304347826087, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=04138083-0e4b-4c91-969b-830c11b671b7"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.38461538461538464, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.45652173913043476, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.43333333333333335, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cc074bd7-71ca-4a6d-9499-2c5830e3982a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5416666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5416666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.20689655172413793, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e6f5abfa-2851-44f9-9081-25d161be4a5b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9905660377358491, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.8235294117647058, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.4716981132075472, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8235294117647058, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.3076923076923077, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8391812865497076, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e6f5abfa-2851-44f9-9081-25d161be4a5b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/900a4b23-89c9-431f-b094-299bb13d5d1d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d0aa5a72-147d-48ec-90c9-25340e891e74"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/21b79a4c-0223-4b1c-a4fd-81c594c4dc68"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8043478260869565, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0775bee7-9a04-421e-b444-260cbeca00e1"], "isController": false}, {"data": [0.10869565217391304, 500, 1500, "login"], "isController": true}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/7799c3c5-37f6-4f78-a5ee-2438b3eea829"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4593d409-910d-4ae6-b8c6-ba7c5319cee4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN="], "isController": false}, {"data": [0.8235294117647058, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=21b79a4c-0223-4b1c-a4fd-81c594c4dc68"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/books?book="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7799c3c5-37f6-4f78-a5ee-2438b3eea829"], "isController": false}, {"data": [0.21428571428571427, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=86f82efb-9d87-44cf-a4c7-71c18138692a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books?book=-3"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/86f82efb-9d87-44cf-a4c7-71c18138692a"], "isController": false}, {"data": [0.2391304347826087, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/books?book=-2"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1312, 78, 5.945121951219512, 345.7614329268291, 0, 5019, 117.0, 902.0, 1114.0, 1541.6099999999997, 5.2452934285908475, 749.5624093905045, 3.77286570129813], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 55, 2, 3.6363636363636362, 1819.5272727272727, 1337, 6497, 1779.0, 2265.4, 2647.6, 6497.0, 0.24221499002514632, 291.44974118089715, 1.168123936180754], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 15, 0, 0.0, 319.80000000000007, 225, 1135, 230.0, 727.0000000000002, 1135.0, 1135.0, 0.09195740532985121, 7.467216706055089, 0.20524581555490162], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 130.93333333333334, 111, 343, 116.0, 208.00000000000009, 343.0, 343.0, 0.09096863401499163, 0.07062506254093588, 0.03233650662251656], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 18, 0, 0.0, 469.22222222222223, 223, 1439, 339.0, 1340.0000000000002, 1439.0, 1439.0, 0.09392464112960036, 18.84905808749863, 0.2072334692631612], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 142.625, 112, 337, 115.5, 337.0, 337.0, 337.0, 0.05299697917218719, 0.03938545034183052, 0.026601999311039272], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/04138083-0e4b-4c91-969b-830c11b671b7", 3, 0, 0.0, 293.0, 215, 429, 235.0, 429.0, 429.0, 429.0, 0.02358861456203806, 0.023657721831262777, 0.015126813374744455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 141.0, 111, 340, 113.5, 340.0, 340.0, 340.0, 0.052999085765770546, 0.01418139599591907, 0.030226041100791013], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 139.25, 110, 328, 112.5, 328.0, 328.0, 328.0, 0.05299873465521011, 0.014284815200037099, 0.03115745924066063], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 111.75, 110, 114, 112.0, 114.0, 114.0, 114.0, 0.05299873465521011, 0.014284815200037099, 0.031209215817472356], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 7, 7, 100.0, 118.42857142857142, 114, 129, 117.0, 129.0, 129.0, 129.0, 0.06099526850988559, 0.017988838955063913, 0.030259371487326055], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2050bbb7-8cc1-498c-8575-699b30782ed9", 1, 0, 0.0, 204.0, 204, 204, 204.0, 204.0, 204.0, 204.0, 4.901960784313726, 1.5653722426470589, 2.924900428921569], "isController": false}, {"data": ["https://demoqa.com/books", 55, 2, 3.6363636363636362, 1218.509090909091, 0, 5019, 1003.0, 1669.1999999999998, 2192.2, 5019.0, 0.24102510166877014, 277.8860564787547, 0.45862386444310055], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cc074bd7-71ca-4a6d-9499-2c5830e3982a", 3, 0, 0.0, 562.0, 247, 954, 485.0, 954.0, 954.0, 954.0, 0.024751045731682166, 0.024823558560974204, 0.015872252633923785], "isController": false}, {"data": ["deleteBook", 15, 9, 60.0, 270.0, 114, 643, 119.0, 563.8000000000001, 643.0, 643.0, 0.08483107305652011, 0.021141493988304623, 0.050390541052583955], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 9, 60.0, 270.0, 114, 643, 119.0, 563.8000000000001, 643.0, 643.0, 0.08576378366943206, 0.021373942961366275, 0.050944580872389206], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 12, 52.17391304347826, 617.9130434782608, 0, 4152, 534.0, 869.2000000000002, 3501.999999999991, 4152.0, 0.10248275616233268, 0.07745820068128755, 0.03618574219794322], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 128.44444444444443, 108, 404, 112.5, 144.8000000000004, 404.0, 404.0, 0.09302277507609781, 0.02489085973715898, 0.053052051410587026], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 154.8, 112, 324, 113.0, 324.0, 324.0, 324.0, 0.04165417041554201, 0.011227100619814056, 0.024528774180245926], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 112.94444444444444, 109, 117, 113.0, 116.1, 117.0, 117.0, 0.09302277507609781, 0.06913118343057659, 0.0466930726456194], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 157.6, 113, 334, 114.0, 334.0, 334.0, 334.0, 0.04165347639914027, 0.011226913560705777, 0.024487688273713323], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 167.38888888888889, 109, 440, 113.0, 345.50000000000017, 440.0, 440.0, 0.09291617412491031, 0.02504381255710473, 0.0547152861301962], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 174.6111111111111, 111, 340, 113.0, 338.2, 340.0, 340.0, 0.09291473524462385, 0.025043424733902524, 0.05462370177467144], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 268.53333333333336, 110, 1356, 114.0, 994.8000000000002, 1356.0, 1356.0, 0.09467425743824083, 11.380523749826432, 0.05457329917696513], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=04138083-0e4b-4c91-969b-830c11b671b7", 1, 0, 0.0, 550.0, 550, 550, 550.0, 550.0, 550.0, 550.0, 1.8181818181818181, 0.3284801136363636, 1.2535511363636362], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 261.6, 110, 907, 113.0, 895.6, 907.0, 907.0, 0.0946736598943442, 3.733741771281061, 0.05466540947935799], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 127.0, 109, 325, 113.0, 199.60000000000008, 325.0, 325.0, 0.09467246482917932, 0.07035717356934126, 0.047521139572459146], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 112.6, 109, 115, 113.0, 115.0, 115.0, 115.0, 0.041654864455071064, 0.01114593052801706, 0.023756289884532714], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 157.79999999999998, 108, 343, 113.0, 342.4, 343.0, 343.0, 0.0946730623579904, 0.044291707428679626, 0.05293308981317849], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 113.6, 111, 117, 113.0, 117.0, 117.0, 117.0, 0.04165347639914027, 0.030955366738032956, 0.020908092645662207], "isController": false}, {"data": ["deleteAccount", 13, 7, 53.84615384615385, 324.38461538461536, 111, 912, 333.0, 751.9999999999999, 912.0, 912.0, 0.09313188190877374, 0.021184145013504123, 0.05722097822504962], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 116.2, 115, 117, 117.0, 117.0, 117.0, 117.0, 0.04604178752635893, 0.03623992260375517, 0.0163664166597604], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 2, 8.695652173913043, 853.6086956521739, 0, 1170, 853.0, 1154.2, 1167.3999999999999, 1170.0, 0.10408746967886753, 0.06772845078246624, 0.04371302490632128], "isController": false}, {"data": ["goToProfile", 15, 8, 53.333333333333336, 233.60000000000002, 111, 954, 115.0, 652.8000000000002, 954.0, 954.0, 0.0848008593153744, 0.09365636571783928, 0.057588396062413436], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 272.4, 225, 448, 230.0, 448.0, 448.0, 448.0, 0.041613955656168856, 0.06449350354134763, 0.09359076159780944], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cc074bd7-71ca-4a6d-9499-2c5830e3982a", 1, 0, 0.0, 827.0, 827, 827, 827.0, 827.0, 827.0, 827.0, 1.2091898428053203, 0.2184571493349456, 0.833679715840387], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 15, 0, 0.0, 113.73333333333333, 110, 122, 114.0, 118.4, 122.0, 122.0, 0.09202058807290485, 0.06838639406589901, 0.04619002174753231], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 12, 0, 0.0, 834.4166666666665, 343, 1430, 857.5, 1329.8000000000004, 1430.0, 1430.0, 0.05611462347087651, 15.125859328237812, 0.028408941456080954], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 15, 0, 0.0, 127.53333333333333, 110, 324, 113.0, 205.20000000000007, 324.0, 324.0, 0.09202284620528456, 0.033837567406734846, 0.05196654739483323], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 12, 0, 0.0, 926.0833333333333, 329, 1351, 912.0, 1311.4, 1351.0, 1351.0, 0.056113573873520006, 46.28476173796597, 0.028353611668350074], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 12, 0, 0.0, 259.25, 109, 340, 328.5, 338.8, 340.0, 340.0, 0.05631476197627271, 0.0926022200921685, 0.02756618597715498], "isController": false}, {"data": ["addBook", 58, 25, 43.10344827586207, 968.0172413793101, 563, 2812, 791.5, 1743.8, 2146.0, 2812.0, 0.27245140500371096, 68.57702143235454, 0.9785671683726196], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e6f5abfa-2851-44f9-9081-25d161be4a5b", 1, 0, 0.0, 471.0, 471, 471, 471.0, 471.0, 471.0, 471.0, 2.1231422505307855, 0.3835755042462845, 1.463807059447983], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 15, 0, 0.0, 127.93333333333335, 109, 327, 115.0, 201.00000000000006, 327.0, 327.0, 0.07478685745624969, 0.05557890480879494, 0.03753949680909408], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 15, 0, 0.0, 156.53333333333336, 108, 336, 113.0, 336.0, 336.0, 336.0, 0.07478723032971196, 0.02001142686556746, 0.04265209229741386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 15, 0, 0.0, 170.0, 110, 335, 112.0, 333.8, 335.0, 335.0, 0.0747887218607434, 0.020157897689028495, 0.0439675884376636], "isController": false}, {"data": ["https://demoqa.com/books-0", 53, 0, 0.0, 203.8679245283019, 111, 653, 116.0, 455.8, 463.79999999999995, 653.0, 0.25035309233305464, 0.18605342115767048, 0.12102029365709184], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 15, 0, 0.0, 185.46666666666667, 109, 341, 113.0, 338.0, 341.0, 341.0, 0.07478834897240809, 0.020157797183969366, 0.04404040471715046], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 12, 0, 0.0, 135.75, 108, 387, 113.5, 305.4000000000003, 387.0, 387.0, 0.0563729635266926, 0.0418943605896612, 0.02764055218492211], "isController": false}, {"data": ["https://demoqa.com/books-3", 53, 0, 0.0, 703.2452830188679, 537, 1021, 657.0, 983.4, 1002.1999999999999, 1021.0, 0.2503755633450175, 73.61872887456185, 0.12592130383074612], "isController": false}, {"data": ["https://demoqa.com/books-1", 53, 0, 0.0, 160.05660377358495, 110, 346, 114.0, 337.0, 342.2, 346.0, 0.2510266040836818, 0.44419942050745265, 0.12208129768913434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 459.88235294117646, 110, 1341, 115.0, 1232.1999999999998, 1341.0, 1341.0, 0.0778666373521679, 24.742240317627175, 0.043415302282866594], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 15, 0, 0.0, 173.46666666666667, 110, 788, 114.0, 514.4000000000001, 788.0, 788.0, 0.09202284620528456, 5.543304082210144, 0.053572154346852516], "isController": false}, {"data": ["https://demoqa.com/books-2", 53, 0, 0.0, 953.3018867924527, 751, 1879, 875.0, 1188.2, 1792.1, 1879.0, 0.2502384347349833, 225.16498344678655, 0.12560796431033344], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 18, 0, 0.0, 127.44444444444444, 111, 334, 115.0, 142.3000000000003, 334.0, 334.0, 0.0903886712865321, 0.0675266929044893, 0.03213034799638446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 378.11764705882354, 109, 1023, 113.0, 979.0, 1023.0, 1023.0, 0.07786556738806825, 8.09419014084507, 0.04349074630711096], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 15, 0, 0.0, 189.26666666666665, 108, 1020, 114.0, 613.2000000000003, 1020.0, 1020.0, 0.09202284620528456, 1.8270009792764552, 0.05366202040759986], "isController": false}, {"data": ["deleteBooks", 13, 7, 53.84615384615385, 316.00000000000006, 114, 827, 129.0, 761.4, 827.0, 827.0, 0.09340288255665244, 0.022621010619189266, 0.054672119958040555], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books", 171, 27, 15.789473684210526, 162.31578947368433, 1, 1145, 116.0, 319.20000000000005, 341.0, 649.6400000000008, 0.7209683743638825, 1.5880993510757606, 0.3298632887436177], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 146.0, 114, 337, 116.5, 337.0, 337.0, 337.0, 0.050485608446242294, 0.039096765134638806, 0.01794605612737519], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e6f5abfa-2851-44f9-9081-25d161be4a5b", 3, 0, 0.0, 350.6666666666667, 263, 430, 359.0, 430.0, 430.0, 430.0, 0.03093261844615147, 0.030841995540547507, 0.01983634711553333], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/900a4b23-89c9-431f-b094-299bb13d5d1d", 1, 0, 0.0, 246.0, 246, 246, 246.0, 246.0, 246.0, 246.0, 4.065040650406504, 1.2981135670731707, 2.42552718495935], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d0aa5a72-147d-48ec-90c9-25340e891e74", 1, 0, 0.0, 261.0, 261, 261, 261.0, 261.0, 261.0, 261.0, 3.8314176245210727, 1.2235093390804597, 2.286129070881226], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 15, 0, 0.0, 330.7333333333333, 224, 661, 231.0, 536.8000000000001, 661.0, 661.0, 0.07474400179385604, 0.11583860434262651, 0.16810101184692428], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/21b79a4c-0223-4b1c-a4fd-81c594c4dc68", 3, 0, 0.0, 357.0, 214, 512, 345.0, 512.0, 512.0, 512.0, 0.06136600732301021, 0.02776652024055475, 0.039352550268987666], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 115.22222222222223, 113, 117, 115.0, 117.0, 117.0, 117.0, 0.09691122393491873, 0.07864572957999752, 0.03444891163311564], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 1, 4.3478260869565215, 387.34782608695656, 1, 873, 394.0, 808.4, 860.7999999999998, 873.0, 0.10312698967833347, 0.06349543466905204, 0.04460137214943549], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 113.58823529411764, 110, 122, 113.0, 118.0, 122.0, 122.0, 0.07786556738806825, 0.057866891388984314, 0.039084864880338945], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 155.52941176470588, 111, 368, 114.0, 348.79999999999995, 368.0, 368.0, 0.07786592403950092, 0.06211203017075539, 0.042099843581099645], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0775bee7-9a04-421e-b444-260cbeca00e1", 1, 0, 0.0, 208.0, 208, 208, 208.0, 208.0, 208.0, 208.0, 4.807692307692308, 1.5352689302884617, 2.86865234375], "isController": false}, {"data": ["login", 23, 2, 8.695652173913043, 2001.1304347826087, 3, 3067, 2214.0, 2964.6, 3053.0, 3067.0, 0.10317834152031044, 59.19209851568984, 0.21640202683758383], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 285.0, 225, 678, 230.0, 678.0, 678.0, 678.0, 0.05295768680824022, 0.0820740712545676, 0.11910307882751682], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 15, 0, 0.0, 131.93333333333334, 112, 345, 117.0, 213.60000000000008, 345.0, 345.0, 0.08827787521039561, 0.07146714702091597, 0.03138002595369531], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 436.3333333333333, 223, 1470, 232.0, 1186.2000000000003, 1470.0, 1470.0, 0.09460379928857943, 15.217606230212038, 0.20953879268208075], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7799c3c5-37f6-4f78-a5ee-2438b3eea829", 3, 0, 0.0, 768.0, 286, 1106, 912.0, 1106.0, 1106.0, 1106.0, 0.024236940328652912, 0.02430794698977201, 0.015542569156069738], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4593d409-910d-4ae6-b8c6-ba7c5319cee4", 1, 0, 0.0, 439.0, 439, 439, 439.0, 439.0, 439.0, 439.0, 2.277904328018223, 0.7274167141230068, 1.359179242596811], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 15, 0, 0.0, 130.2666666666667, 112, 335, 116.0, 204.80000000000007, 335.0, 335.0, 0.07274949439101398, 0.06031671947067468, 0.02586017183430575], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=", 2, 2, 100.0, 115.0, 115, 115, 115.0, 115.0, 115.0, 115.0, 0.964785335262904, 0.31280149541726965, 0.33070278581765555], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 586.7058823529412, 226, 1456, 230.0, 1346.3999999999999, 1456.0, 1456.0, 0.07782493052980466, 32.93886984037878, 0.1680022440475373], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 115.76470588235294, 112, 120, 116.0, 118.4, 120.0, 120.0, 0.07758766264884281, 0.06023651543538089, 0.027579989457205842], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=21b79a4c-0223-4b1c-a4fd-81c594c4dc68", 1, 0, 0.0, 235.0, 235, 235, 235.0, 235.0, 235.0, 235.0, 4.25531914893617, 0.7687832446808511, 2.9338430851063833], "isController": false}, {"data": ["https://demoqa.com/books?book=", 2, 0, 0.0, 1520.5, 1362, 1679, 1520.5, 1679.0, 1679.0, 1679.0, 0.8302200083022001, 993.2317611041927, 1.644224782067248], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7799c3c5-37f6-4f78-a5ee-2438b3eea829", 1, 0, 0.0, 663.0, 663, 663, 663.0, 663.0, 663.0, 663.0, 1.5082956259426847, 0.2724948152337858, 1.039899132730015], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 28, 16, 57.142857142857146, 566.9999999999999, 1, 1542, 115.0, 1467.3, 1517.6999999999998, 1542.0, 0.11913778284586124, 56.02765046995601, 0.1373500073929249], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 323.72222222222223, 223, 550, 231.5, 521.2, 550.0, 550.0, 0.09286056985436368, 0.143915746444214, 0.20884559802206987], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=86f82efb-9d87-44cf-a4c7-71c18138692a", 1, 0, 0.0, 533.0, 533, 533, 533.0, 533.0, 533.0, 533.0, 1.876172607879925, 0.3389569652908067, 1.2935330675422139], "isController": false}, {"data": ["https://demoqa.com/books?book=-1", 2, 0, 0.0, 221.5, 112, 331, 221.5, 331.0, 331.0, 331.0, 1.4357501794687726, 2.540604809763101, 0.6982456927494616], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 18, 0, 0.0, 125.66666666666667, 110, 336, 114.0, 138.90000000000032, 336.0, 336.0, 0.09408714560508488, 0.06992218535690391, 0.04722733675880237], "isController": false}, {"data": ["https://demoqa.com/books?book=-0", 2, 0, 0.0, 451.5, 445, 458, 451.5, 458.0, 458.0, 458.0, 1.3289036544850499, 0.987593438538206, 0.6501764950166113], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 18, 0, 0.0, 186.61111111111114, 109, 345, 114.0, 342.3, 345.0, 345.0, 0.0939790739928576, 0.04867210505294154, 0.05228197833782344], "isController": false}, {"data": ["https://demoqa.com/books?book=-3", 2, 0, 0.0, 908.0, 890, 926, 908.0, 926.0, 926.0, 926.0, 1.0251153254741159, 301.4179427216812, 0.5155609302921579], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 18, 0, 0.0, 291.5, 109, 1215, 113.0, 918.9000000000004, 1215.0, 1215.0, 0.09398005534381036, 14.115011967772672, 0.05390392497258915], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/86f82efb-9d87-44cf-a4c7-71c18138692a", 3, 0, 0.0, 326.3333333333333, 215, 437, 327.0, 437.0, 437.0, 437.0, 0.032061215547552126, 0.026728116216562823, 0.02056008939735602], "isController": false}, {"data": ["register", 23, 12, 52.17391304347826, 617.9130434782608, 0, 4152, 534.0, 869.2000000000002, 3501.999999999991, 4152.0, 0.10053897633837049, 0.07598905900982222, 0.035499410972736456], "isController": true}, {"data": ["https://demoqa.com/books?book=-2", 2, 0, 0.0, 1066.5, 901, 1232, 1066.5, 1232.0, 1232.0, 1232.0, 1.0193679918450562, 917.2291109199796, 0.5116749490316004], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 18, 0, 0.0, 278.55555555555554, 109, 1102, 113.5, 719.5000000000006, 1102.0, 1102.0, 0.09408616201637099, 4.631875231948524, 0.05405666535120274], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 12, 15.384615384615385, 0.9146341463414634], "isController": false}, {"data": ["400/Bad Request", 2, 2.5641025641025643, 0.1524390243902439], "isController": false}, {"data": ["406/Not Acceptable", 7, 8.974358974358974, 0.5335365853658537], "isController": false}, {"data": ["Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com: Try again", 1, 1.2820512820512822, 0.07621951219512195], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 8, 10.256410256410257, 0.6097560975609756], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 7, 8.974358974358974, 0.5335365853658537], "isController": false}, {"data": ["401/Unauthorized", 41, 52.56410256410256, 3.125], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1312, 78, "401/Unauthorized", 41, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 12, "Test failed: code expected to contain /200/", 8, "406/Not Acceptable", 7, "Test failed: code expected to contain /204/", 7], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 7, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/books", 55, 2, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 1, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com: Try again", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 9, "401/Unauthorized", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 12, "406/Not Acceptable", 7, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 5, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 23, 2, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 171, 27, "401/Unauthorized", 25, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 23, 1, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=", 2, 2, "400/Bad Request", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 28, 16, "Test failed: code expected to contain /200/", 8, "Test failed: code expected to contain /204/", 7, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: demoqa.com", 1, "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
